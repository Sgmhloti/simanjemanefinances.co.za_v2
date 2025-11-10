import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  FileText, Shield, CheckCircle, XCircle, AlertCircle, Save, 
  BarChart3, Clock, AlertTriangle, TrendingUp, RefreshCw, Mail,
  Eye, Activity
} from "lucide-react";

interface KycSettings {
  id: string;
  auto_verification_enabled: boolean;
  auto_approve_complete: boolean;
  reverification_frequency_months: number;
  min_documents_required: number;
  require_id_verification: boolean;
  require_address_verification: boolean;
  require_bank_verification: boolean;
}

interface Alert {
  id: string;
  application_id: string;
  alert_type: string;
  severity: string;
  message: string;
  is_resolved: boolean;
  created_at: string;
}

interface AuditLog {
  id: string;
  action: string;
  created_at: string;
  details: any;
}

interface Analytics {
  avgVerificationTime: number;
  pendingReviews: number;
  fraudAlerts: number;
  riskScore: number;
  totalVerifications: number;
  autoApproved: number;
}

const KycSettings = () => {
  const [settings, setSettings] = useState<KycSettings | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>({
    avgVerificationTime: 0,
    pendingReviews: 0,
    fraudAlerts: 0,
    riskScore: 0,
    totalVerifications: 0,
    autoApproved: 0
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isCheckingCompliance, setIsCheckingCompliance] = useState(false);

  useEffect(() => {
    loadSettings();
    loadAlerts();
    loadAuditLogs();
    calculateAnalytics();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('kyc_settings')
        .select('*')
        .single();

      if (error) throw error;
      if (data) setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error('Failed to load KYC settings');
    }
  };

  const loadAlerts = async () => {
    try {
      const { data, error } = await supabase
        .from('kyc_alerts')
        .select('*')
        .eq('is_resolved', false)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setAlerts(data || []);
    } catch (error) {
      console.error('Error loading alerts:', error);
    }
  };

  const loadAuditLogs = async () => {
    try {
      const { data, error } = await supabase
        .from('kyc_audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setAuditLogs(data || []);
    } catch (error) {
      console.error('Error loading audit logs:', error);
    }
  };

  const calculateAnalytics = async () => {
    try {
      // Fetch recent applications
      const { data: applications, error } = await supabase
        .from('loan_applications')
        .select('id, status, created_at, approved_at');

      if (error) throw error;

      const pending = applications?.filter(a => a.status === 'pending').length || 0;
      const approved = applications?.filter(a => a.status === 'approved').length || 0;
      
      // Calculate average verification time (in hours)
      const verifiedApps = applications?.filter(a => a.approved_at && a.created_at) || [];
      const avgTime = verifiedApps.length > 0
        ? verifiedApps.reduce((sum, app) => {
            const created = new Date(app.created_at).getTime();
            const approved = new Date(app.approved_at!).getTime();
            return sum + (approved - created) / (1000 * 60 * 60);
          }, 0) / verifiedApps.length
        : 0;

      // Fetch fraud alerts
      const { data: fraudData } = await supabase
        .from('kyc_alerts')
        .select('id')
        .in('alert_type', ['expired_document', 'duplicate_id']);

      setAnalytics({
        avgVerificationTime: Math.round(avgTime * 10) / 10,
        pendingReviews: pending,
        fraudAlerts: fraudData?.length || 0,
        riskScore: Math.min(100, Math.round((fraudData?.length || 0) / Math.max(applications?.length || 1, 1) * 100)),
        totalVerifications: applications?.length || 0,
        autoApproved: approved
      });
    } catch (error) {
      console.error('Error calculating analytics:', error);
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('kyc_settings')
        .update({
          auto_verification_enabled: settings.auto_verification_enabled,
          auto_approve_complete: settings.auto_approve_complete,
          reverification_frequency_months: settings.reverification_frequency_months,
          min_documents_required: settings.min_documents_required,
          require_id_verification: settings.require_id_verification,
          require_address_verification: settings.require_address_verification,
          require_bank_verification: settings.require_bank_verification,
        })
        .eq('id', settings.id);

      if (error) throw error;

      // Log the action
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from('kyc_audit_log').insert([{
        action: 'settings_updated',
        admin_user_id: user?.id,
        details: settings as any,
      }]);

      toast.success('KYC settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const runComplianceCheck = async () => {
    setIsCheckingCompliance(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await supabase.functions.invoke('check-kyc-compliance', {
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });

      if (response.error) throw response.error;

      toast.success('Compliance check completed');
      loadAlerts();
      calculateAnalytics();
    } catch (error) {
      console.error('Error running compliance check:', error);
      toast.error('Failed to run compliance check');
    } finally {
      setIsCheckingCompliance(false);
    }
  };

  const resolveAlert = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from('kyc_alerts')
        .update({ is_resolved: true, resolved_at: new Date().toISOString() })
        .eq('id', alertId);

      if (error) throw error;

      toast.success('Alert resolved');
      loadAlerts();
    } catch (error) {
      console.error('Error resolving alert:', error);
      toast.error('Failed to resolve alert');
    }
  };

  if (!settings) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-primary">Advanced KYC Settings</h1>
          <p className="text-muted-foreground">Automated verification & compliance management</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={runComplianceCheck}
            disabled={isCheckingCompliance}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isCheckingCompliance ? 'animate-spin' : ''}`} />
            {isCheckingCompliance ? 'Checking...' : 'Run Compliance Check'}
          </Button>
          <Button onClick={handleSaveSettings} disabled={isSaving}>
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>

      {/* Analytics Dashboard */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Verification Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.avgVerificationTime}h</div>
            <p className="text-xs text-muted-foreground">Per application</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.pendingReviews}</div>
            <p className="text-xs text-muted-foreground">Awaiting verification</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fraud Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{analytics.fraudAlerts}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Risk Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.riskScore}%</div>
            <p className="text-xs text-muted-foreground">Overall risk level</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="settings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="alerts">
            Alerts
            {alerts.length > 0 && (
              <Badge variant="destructive" className="ml-2">{alerts.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-4">
          {/* Automation Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Automation & Verification Rules
              </CardTitle>
              <CardDescription>
                Configure automated verification and approval workflows
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Auto-Verification</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically verify documents when uploaded
                  </p>
                </div>
                <Switch
                  checked={settings.auto_verification_enabled}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, auto_verification_enabled: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Auto-Approve Complete Applications</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically approve when all requirements are met
                  </p>
                </div>
                <Switch
                  checked={settings.auto_approve_complete}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, auto_approve_complete: checked })
                  }
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="minDocs" className="text-base">
                  Minimum Documents Required
                </Label>
                <p className="text-sm text-muted-foreground mb-2">
                  Minimum number of documents needed for review
                </p>
                <Input
                  id="minDocs"
                  type="number"
                  min="1"
                  max="4"
                  value={settings.min_documents_required}
                  onChange={(e) => 
                    setSettings({ ...settings, min_documents_required: Number(e.target.value) })
                  }
                  className="w-24"
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="reverify" className="text-base">
                  Re-verification Frequency
                </Label>
                <p className="text-sm text-muted-foreground mb-2">
                  Schedule periodic KYC document re-verification
                </p>
                <div className="flex items-center gap-2">
                  <Input
                    id="reverify"
                    type="number"
                    min="1"
                    max="24"
                    value={settings.reverification_frequency_months}
                    onChange={(e) => 
                      setSettings({ ...settings, reverification_frequency_months: Number(e.target.value) })
                    }
                    className="w-24"
                  />
                  <span className="text-sm text-muted-foreground">months</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Third-Party Integration Toggles */}
          <Card>
            <CardHeader>
              <CardTitle>Third-Party Verification</CardTitle>
              <CardDescription>
                Enable external verification services (API keys required)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">ID/Passport Verification</Label>
                  <p className="text-sm text-muted-foreground">
                    Verify ID authenticity via external API
                  </p>
                </div>
                <Switch
                  checked={settings.require_id_verification}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, require_id_verification: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Address Verification</Label>
                  <p className="text-sm text-muted-foreground">
                    Verify physical address authenticity
                  </p>
                </div>
                <Switch
                  checked={settings.require_address_verification}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, require_address_verification: checked })
                  }
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Bank Account Verification</Label>
                  <p className="text-sm text-muted-foreground">
                    Verify bank account ownership
                  </p>
                </div>
                <Switch
                  checked={settings.require_bank_verification}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, require_bank_verification: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Compliance Notice */}
          <Card className="border-primary/20 bg-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security & Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                <p>All documents are encrypted at rest (AES-256)</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                <p>Access controlled via pre-signed URLs</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                <p>Complete audit trail for all KYC actions</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                <p>FICA & National Credit Act compliant (NCRCP20589)</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Compliance Alerts</CardTitle>
              <CardDescription>
                Review and resolve compliance issues
              </CardDescription>
            </CardHeader>
            <CardContent>
              {alerts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                  <p>No active alerts. All applications are compliant.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-start justify-between p-4 border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertCircle className={`h-4 w-4 ${
                            alert.severity === 'high' ? 'text-destructive' :
                            alert.severity === 'medium' ? 'text-yellow-500' :
                            'text-blue-500'
                          }`} />
                          <Badge variant={
                            alert.severity === 'high' ? 'destructive' :
                            alert.severity === 'medium' ? 'secondary' :
                            'outline'
                          }>
                            {alert.severity.toUpperCase()}
                          </Badge>
                          <Badge variant="outline">{alert.alert_type}</Badge>
                        </div>
                        <p className="text-sm font-medium mb-1">{alert.message}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(alert.created_at).toLocaleString()}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => resolveAlert(alert.id)}
                      >
                        Resolve
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Audit Trail
              </CardTitle>
              <CardDescription>
                Complete log of all KYC-related actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              {auditLogs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-2" />
                  <p>No audit logs available.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start justify-between p-3 border rounded-lg text-sm"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{log.action.replace(/_/g, ' ').toUpperCase()}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(log.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default KycSettings;