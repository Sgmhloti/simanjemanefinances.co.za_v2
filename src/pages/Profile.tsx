
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, Shield } from "lucide-react";
import UserNavbar from "@/components/UserNavbar";
import UserFooter from "@/components/UserFooter";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Profile = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("personal");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    employerName: "",
    employmentStatus: "",
    monthlyIncome: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      if (data) {
        setProfileData({
          fullName: data.full_name || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          city: data.city || "",
          postalCode: data.postal_code || "",
          employerName: data.employer_name || "",
          employmentStatus: data.employment_status || "",
          monthlyIncome: data.monthly_income?.toString() || "",
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('profiles')
        .update({
          phone: profileData.phone,
          address: profileData.address,
          city: profileData.city,
          postal_code: profileData.postalCode,
          employer_name: profileData.employerName,
          employment_status: profileData.employmentStatus,
          monthly_income: profileData.monthlyIncome ? parseFloat(profileData.monthlyIncome) : null,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col dark:bg-gray-950">
      <UserNavbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Profile Settings</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your account settings and preferences</p>
        </div>
        
        <div className="grid md:grid-cols-[250px_1fr] gap-8">
          <Card className="h-fit bg-white dark:bg-gray-900">
            <CardContent className="p-6">
              <div className="flex flex-col items-center space-y-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src="https://github.com/shadcn.png" alt="User" />
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">{profileData.fullName || "User"}</h2>
                  <p className="text-gray-500 dark:text-gray-400">{profileData.email}</p>
                </div>
                <Button variant="outline" className="w-full">Change Photo</Button>
              </div>
            </CardContent>
          </Card>
          
          <Tabs defaultValue="personal" className="w-full" onValueChange={setActiveTab}>
            <TabsList className="w-full mb-6 bg-white dark:bg-gray-900">
              <TabsTrigger value="personal" className="flex-1">Personal Info</TabsTrigger>
              <TabsTrigger value="security" className="flex-1">Security</TabsTrigger>
            </TabsList>
            
            <TabsContent value="personal">
              <Card className="bg-white dark:bg-gray-900">
                <CardHeader>
                  <CardTitle className="text-xl text-gray-900 dark:text-white">Personal Information</CardTitle>
                  <CardDescription className="text-gray-500 dark:text-gray-400">Update your personal details</CardDescription>
                </CardHeader>
                <CardContent>
                  <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }}>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input 
                          id="fullName" 
                          value={profileData.fullName}
                          disabled
                          className="bg-gray-100 dark:bg-gray-800" 
                        />
                        <p className="text-sm text-gray-500 dark:text-gray-400">Name is set from your loan application</p>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="email">Email</Label>
                        <Input 
                          id="email" 
                          type="email" 
                          value={profileData.email}
                          disabled
                          className="bg-gray-100 dark:bg-gray-800" 
                        />
                        <p className="text-sm text-gray-500 dark:text-gray-400">Email cannot be changed</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input 
                          id="phone" 
                          type="tel" 
                          value={profileData.phone}
                          onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input 
                          id="city" 
                          value={profileData.city}
                          onChange={(e) => setProfileData({...profileData, city: e.target.value})}
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="address">Address</Label>
                        <Input 
                          id="address" 
                          value={profileData.address}
                          onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="postalCode">Postal Code</Label>
                        <Input 
                          id="postalCode" 
                          value={profileData.postalCode}
                          onChange={(e) => setProfileData({...profileData, postalCode: e.target.value})}
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="employmentStatus">Employment Status</Label>
                        <Input 
                          id="employmentStatus" 
                          value={profileData.employmentStatus}
                          onChange={(e) => setProfileData({...profileData, employmentStatus: e.target.value})}
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="employerName">Employer Name</Label>
                        <Input 
                          id="employerName" 
                          value={profileData.employerName}
                          onChange={(e) => setProfileData({...profileData, employerName: e.target.value})}
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="monthlyIncome">Monthly Income</Label>
                        <Input 
                          id="monthlyIncome" 
                          type="number"
                          value={profileData.monthlyIncome}
                          onChange={(e) => setProfileData({...profileData, monthlyIncome: e.target.value})}
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                    </div>
                    <Button type="submit">Save Changes</Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="security">
              <div className="space-y-6">
                <Card className="bg-white dark:bg-gray-900">
                  <CardHeader>
                    <CardTitle className="text-xl text-gray-900 dark:text-white">Change Password</CardTitle>
                    <CardDescription className="text-gray-500 dark:text-gray-400">Update your password to keep your account secure</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Current Password</Label>
                        <Input 
                          id="currentPassword" 
                          type="password" 
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">New Password</Label>
                        <Input 
                          id="newPassword" 
                          type="password" 
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                        <Input 
                          id="confirmPassword" 
                          type="password" 
                          className="bg-gray-50 dark:bg-gray-800" 
                        />
                      </div>
                      <Button>Update Password</Button>
                    </form>
                  </CardContent>
                </Card>
                
                <Card className="bg-white dark:bg-gray-900">
                  <CardHeader>
                    <CardTitle className="text-xl text-gray-900 dark:text-white">Two-Factor Authentication</CardTitle>
                    <CardDescription className="text-gray-500 dark:text-gray-400">Add an extra layer of security to your account</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between py-4">
                      <div className="flex items-center space-x-4">
                        <Shield className="h-8 w-8 text-primary" />
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white">Two-Factor Authentication</h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {twoFactorEnabled 
                              ? "Your account is protected with two-factor authentication" 
                              : "Protect your account with two-factor authentication"}
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant={twoFactorEnabled ? "outline" : "default"}
                        onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                      >
                        {twoFactorEnabled ? "Disable" : "Enable"}
                      </Button>
                    </div>
                    
                    {twoFactorEnabled && (
                      <div className="mt-4 p-4 border border-green-200 bg-green-50 rounded-lg dark:border-green-900 dark:bg-green-900/20">
                        <div className="flex items-start">
                          <Check className="h-5 w-5 text-green-500 mt-0.5 mr-3" />
                          <div>
                            <h4 className="font-medium text-green-800 dark:text-green-400">Two-Factor Authentication is Enabled</h4>
                            <p className="text-sm text-green-700 dark:text-green-500 mt-1">
                              Your account is now more secure. You'll need to enter a verification code when logging in.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <UserFooter />
    </div>
  );
};

export default Profile;
