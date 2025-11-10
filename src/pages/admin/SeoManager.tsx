import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Search, Plus, Edit, Trash2, Globe } from "lucide-react";

const SeoManager = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    page_path: "",
    page_title: "",
    meta_description: "",
    meta_keywords: "",
    og_title: "",
    og_description: "",
    og_image: "",
    canonical_url: "",
    robots_meta: "index, follow",
  });

  const { data: seoPages, isLoading } = useQuery({
    queryKey: ["seo-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_settings")
        .select("*")
        .order("page_path");

      if (error) throw error;
      return data;
    },
  });

  const createOrUpdateMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (editingPage) {
        const { error } = await supabase
          .from("seo_settings")
          .update(data)
          .eq("id", editingPage.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("seo_settings")
          .insert(data);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seo-settings"] });
      toast({ title: editingPage ? "SEO settings updated" : "SEO settings created" });
      handleCloseDialog();
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to save SEO settings", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("seo_settings")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seo-settings"] });
      toast({ title: "SEO settings deleted" });
    },
  });

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingPage(null);
    setFormData({
      page_path: "",
      page_title: "",
      meta_description: "",
      meta_keywords: "",
      og_title: "",
      og_description: "",
      og_image: "",
      canonical_url: "",
      robots_meta: "index, follow",
    });
  };

  const handleEdit = (page: any) => {
    setEditingPage(page);
    setFormData({
      page_path: page.page_path,
      page_title: page.page_title,
      meta_description: page.meta_description || "",
      meta_keywords: page.meta_keywords || "",
      og_title: page.og_title || "",
      og_description: page.og_description || "",
      og_image: page.og_image || "",
      canonical_url: page.canonical_url || "",
      robots_meta: page.robots_meta || "index, follow",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createOrUpdateMutation.mutate(formData);
  };

  const filteredPages = seoPages?.filter((page) =>
    page.page_path.toLowerCase().includes(searchTerm.toLowerCase()) ||
    page.page_title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary">SEO Manager</h1>
          <p className="text-muted-foreground">Manage SEO settings for your pages</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Page SEO
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPage ? "Edit" : "Add"} SEO Settings</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Page Path *</Label>
                <Input
                  placeholder="e.g., /about, /services"
                  value={formData.page_path}
                  onChange={(e) => setFormData({ ...formData, page_path: e.target.value })}
                  required
                  disabled={!!editingPage}
                />
              </div>
              <div>
                <Label>Page Title * (Max 60 chars)</Label>
                <Input
                  placeholder="Main keyword, keep under 60 characters"
                  value={formData.page_title}
                  onChange={(e) => setFormData({ ...formData, page_title: e.target.value })}
                  required
                  maxLength={60}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.page_title.length}/60 characters
                </p>
              </div>
              <div>
                <Label>Meta Description (Max 160 chars)</Label>
                <Textarea
                  placeholder="Include target keyword naturally"
                  value={formData.meta_description}
                  onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                  maxLength={160}
                  rows={3}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.meta_description.length}/160 characters
                </p>
              </div>
              <div>
                <Label>Meta Keywords (comma-separated)</Label>
                <Input
                  placeholder="keyword1, keyword2, keyword3"
                  value={formData.meta_keywords}
                  onChange={(e) => setFormData({ ...formData, meta_keywords: e.target.value })}
                />
              </div>
              <div>
                <Label>Open Graph Title</Label>
                <Input
                  placeholder="Title for social media shares"
                  value={formData.og_title}
                  onChange={(e) => setFormData({ ...formData, og_title: e.target.value })}
                />
              </div>
              <div>
                <Label>Open Graph Description</Label>
                <Textarea
                  placeholder="Description for social media shares"
                  value={formData.og_description}
                  onChange={(e) => setFormData({ ...formData, og_description: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label>Open Graph Image URL</Label>
                <Input
                  placeholder="https://example.com/image.jpg"
                  value={formData.og_image}
                  onChange={(e) => setFormData({ ...formData, og_image: e.target.value })}
                  type="url"
                />
              </div>
              <div>
                <Label>Canonical URL</Label>
                <Input
                  placeholder="https://example.com/page"
                  value={formData.canonical_url}
                  onChange={(e) => setFormData({ ...formData, canonical_url: e.target.value })}
                  type="url"
                />
              </div>
              <div>
                <Label>Robots Meta</Label>
                <Input
                  placeholder="index, follow"
                  value={formData.robots_meta}
                  onChange={(e) => setFormData({ ...formData, robots_meta: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit">
                  {editingPage ? "Update" : "Create"} SEO Settings
                </Button>
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>SEO Best Practices</CardTitle>
          <CardDescription>Follow these guidelines for optimal search engine visibility</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            <li>✓ Title tags: Include main keyword, keep under 60 characters</li>
            <li>✓ Meta description: Max 160 characters with target keyword</li>
            <li>✓ Single H1: Must match page's primary intent</li>
            <li>✓ Images: Add descriptive alt attributes with keywords</li>
            <li>✓ Canonical tags: Prevent duplicate content issues</li>
          </ul>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search pages..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Loading SEO settings...
            </CardContent>
          </Card>
        ) : filteredPages?.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No SEO settings found. Add your first page SEO configuration.
            </CardContent>
          </Card>
        ) : (
          filteredPages?.map((page) => (
            <Card key={page.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-semibold text-lg">{page.page_path}</h3>
                    </div>
                    <p className="font-medium">{page.page_title}</p>
                    {page.meta_description && (
                      <p className="text-sm text-muted-foreground">{page.meta_description}</p>
                    )}
                    <div className="flex gap-4 text-xs text-muted-foreground">
                      {page.meta_keywords && (
                        <span>Keywords: {page.meta_keywords}</span>
                      )}
                      {page.meta_keywords && <span>•</span>}
                      <span>{page.robots_meta}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(page)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteMutation.mutate(page.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default SeoManager;
