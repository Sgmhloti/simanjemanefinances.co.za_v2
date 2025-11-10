import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";
import { Resend } from "npm:resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ReminderRequest {
  applicationId: string;
  reminderType: "missing_documents" | "expiring_documents" | "expired_documents";
  missingDocuments?: string[];
  expiringDocuments?: string[];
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

    const { applicationId, reminderType, missingDocuments, expiringDocuments }: ReminderRequest = await req.json();

    console.log(`Sending ${reminderType} reminder for application ${applicationId}`);

    // Fetch application details
    const { data: application, error: appError } = await supabase
      .from("loan_applications")
      .select("client_name, client_email")
      .eq("id", applicationId)
      .single();

    if (appError || !application) {
      throw new Error("Application not found");
    }

    let subject = "";
    let htmlContent = "";

    switch (reminderType) {
      case "missing_documents":
        subject = "Action Required: Complete Your Loan Application";
        htmlContent = `
          <h1>Dear ${application.client_name},</h1>
          <p>We noticed that your loan application is incomplete. To proceed with your application, we need the following documents:</p>
          <ul>
            ${missingDocuments?.map(doc => `<li>${doc}</li>`).join("") || ""}
          </ul>
          <p>Please upload these documents as soon as possible to avoid delays in processing your application.</p>
          <p>You can upload documents by logging into your account at our portal.</p>
          <br>
          <p>Best regards,<br>Simanjemanje Finances<br>NCRCP20589</p>
        `;
        break;

      case "expiring_documents":
        subject = "Document Expiry Notice - Action Required";
        htmlContent = `
          <h1>Dear ${application.client_name},</h1>
          <p>Some of your submitted documents are expiring soon:</p>
          <ul>
            ${expiringDocuments?.map(doc => `<li>${doc}</li>`).join("") || ""}
          </ul>
          <p>To maintain your application status, please upload updated documents before they expire.</p>
          <p>You can update your documents by logging into your account.</p>
          <br>
          <p>Best regards,<br>Simanjemanje Finances<br>NCRCP20589</p>
        `;
        break;

      case "expired_documents":
        subject = "Urgent: Your Documents Have Expired";
        htmlContent = `
          <h1>Dear ${application.client_name},</h1>
          <p>Important: Some of your submitted documents have expired.</p>
          <p>Your loan application requires valid, up-to-date documentation. Please upload new documents immediately to continue with your application.</p>
          <p>Please log in to your account to update your documents.</p>
          <br>
          <p>Best regards,<br>Simanjemanje Finances<br>NCRCP20589</p>
        `;
        break;
    }

    // Send email
    const emailResponse = await resend.emails.send({
      from: "Simanjemanje Finances <noreply@simanjemanje.co.za>",
      to: [application.client_email],
      subject: subject,
      html: htmlContent,
    });

    console.log("Email sent successfully:", emailResponse);

    // Log the reminder action
    await supabase.from("kyc_audit_log").insert({
      application_id: applicationId,
      admin_user_id: user.id,
      action: `reminder_sent_${reminderType}`,
      details: { email: application.client_email, documents: missingDocuments || expiringDocuments },
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Reminder sent successfully",
        emailId: emailResponse.id 
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error sending reminder:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});