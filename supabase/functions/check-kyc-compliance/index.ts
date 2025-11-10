import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Alert {
  application_id: string;
  alert_type: string;
  severity: string;
  message: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verify admin authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("Unauthorized");
    }

    // Verify admin role
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    if (!roleData) {
      throw new Error("Admin access required");
    }

    console.log("Starting KYC compliance check...");

    // Fetch all applications with their documents
    const { data: applications, error: appsError } = await supabase
      .from("loan_applications")
      .select(`
        id,
        client_name,
        client_email,
        created_at,
        status
      `);

    if (appsError) throw appsError;

    const alerts: Alert[] = [];
    const now = new Date();

    for (const app of applications || []) {
      // Fetch documents for this application
      const { data: documents, error: docsError } = await supabase
        .from("documents")
        .select("*")
        .eq("loan_application_id", app.id);

      if (docsError) {
        console.error(`Error fetching documents for ${app.id}:`, docsError);
        continue;
      }

      // Check for expired documents
      const expiredDocs = documents?.filter(doc => {
        if (!doc.expiry_date) return false;
        return new Date(doc.expiry_date) < now;
      });

      if (expiredDocs && expiredDocs.length > 0) {
        alerts.push({
          application_id: app.id,
          alert_type: "expired_document",
          severity: "high",
          message: `${expiredDocs.length} expired document(s) detected for ${app.client_name}`,
        });
      }

      // Check for missing required documents
      const requiredDocs = ["id_document", "payslip", "bank_statement", "proof_of_residence"];
      const uploadedTypes = documents?.map(d => d.document_type) || [];
      const missingDocs = requiredDocs.filter(type => !uploadedTypes.includes(type));

      if (missingDocs.length > 0) {
        alerts.push({
          application_id: app.id,
          alert_type: "missing_documents",
          severity: "medium",
          message: `Missing ${missingDocs.length} required document(s): ${missingDocs.join(", ")}`,
        });
      }

      // Check for documents expiring soon (within 30 days)
      const soonExpiring = documents?.filter(doc => {
        if (!doc.expiry_date) return false;
        const expiryDate = new Date(doc.expiry_date);
        const daysUntilExpiry = Math.floor((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
      });

      if (soonExpiring && soonExpiring.length > 0) {
        alerts.push({
          application_id: app.id,
          alert_type: "expiring_soon",
          severity: "low",
          message: `${soonExpiring.length} document(s) expiring within 30 days for ${app.client_name}`,
        });
      }
    }

    // Insert new alerts (avoiding duplicates)
    if (alerts.length > 0) {
      // First, get existing unresolved alerts
      const { data: existingAlerts } = await supabase
        .from("kyc_alerts")
        .select("application_id, alert_type")
        .eq("is_resolved", false);

      const existingSet = new Set(
        existingAlerts?.map(a => `${a.application_id}-${a.alert_type}`) || []
      );

      const newAlerts = alerts.filter(
        a => !existingSet.has(`${a.application_id}-${a.alert_type}`)
      );

      if (newAlerts.length > 0) {
        const { error: insertError } = await supabase
          .from("kyc_alerts")
          .insert(newAlerts);

        if (insertError) {
          console.error("Error inserting alerts:", insertError);
        } else {
          console.log(`Inserted ${newAlerts.length} new alerts`);
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        totalApplications: applications?.length || 0,
        alertsGenerated: alerts.length,
        message: "Compliance check completed successfully",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error in compliance check:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});