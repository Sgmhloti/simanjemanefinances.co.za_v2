
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import UserNavbar from "@/components/UserNavbar";
import UserFooter from "@/components/UserFooter";
import { Shield, Smartphone, Lock, Eye, EyeOff, Check, X, AlertTriangle } from "lucide-react";

const SecuritySettings = () => {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const toggleTwoFactor = () => {
    if (!twoFactorEnabled) {
      setShowQRCode(true);
    } else {
      setTwoFactorEnabled(false);
      setShowQRCode(false);
    }
  };

  const verifyTwoFactor = () => {
    // In a real app, this would verify the code against an API
    setTwoFactorEnabled(true);
    setShowQRCode(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col dark:bg-gray-950">
      <UserNavbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Security Settings</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your account security preferences</p>
        </div>
        
        <div className="space-y-8">
          <Card className="bg-white dark:bg-gray-900">
            <CardHeader>
              <CardTitle className="flex items-center text-xl text-gray-900 dark:text-white">
                <Shield className="h-5 w-5 mr-2 text-primary" />
                Two-Factor Authentication
              </CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">
                Add an extra layer of security to your account using a secondary authentication method
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-2">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">Authenticator App</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Use an authentication app like Google Authenticator to get verification codes
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">{twoFactorEnabled ? "Enabled" : "Disabled"}</span>
                  <Switch
                    checked={twoFactorEnabled}
                    onCheckedChange={toggleTwoFactor}
                  />
                </div>
              </div>
              
              {showQRCode && (
                <div className="mt-6 p-6 border border-gray-200 dark:border-gray-800 rounded-lg">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-4">Set up Two-Factor Authentication</h3>
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Step 1: Scan QR Code</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        Scan the QR code below with your authenticator app.
                      </p>
                      <div className="bg-white p-4 rounded-lg w-48 h-48 mx-auto border border-gray-200">
                        {/* Placeholder for QR code image */}
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-500">QR Code</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Step 2: Enter Verification Code</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        Enter the 6-digit verification code from your authenticator app.
                      </p>
                      <div className="flex items-center space-x-4">
                        <Input 
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value)}
                          placeholder="Enter 6-digit code"
                          className="bg-gray-50 dark:bg-gray-800 max-w-xs" 
                        />
                        <Button onClick={verifyTwoFactor}>Verify</Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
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
          
          <Card className="bg-white dark:bg-gray-900">
            <CardHeader>
              <CardTitle className="flex items-center text-xl text-gray-900 dark:text-white">
                <Lock className="h-5 w-5 mr-2 text-primary" />
                Password
              </CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">
                Change your password regularly to keep your account secure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input 
                      id="currentPassword" 
                      type={showCurrentPassword ? "text" : "password"} 
                      className="bg-gray-50 dark:bg-gray-800 pr-10" 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input 
                      id="newPassword" 
                      type={showNewPassword ? "text" : "password"} 
                      className="bg-gray-50 dark:bg-gray-800 pr-10" 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Input 
                      id="confirmPassword" 
                      type={showConfirmPassword ? "text" : "password"} 
                      className="bg-gray-50 dark:bg-gray-800 pr-10" 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Password Requirements:</p>
                  <ul className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-500 mr-2" />
                      At least 8 characters long
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-500 mr-2" />
                      Combination of uppercase and lowercase letters
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-500 mr-2" />
                      At least one number
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-500 mr-2" />
                      At least one special character
                    </li>
                  </ul>
                </div>
                
                <Button>Update Password</Button>
              </form>
            </CardContent>
          </Card>
          
          <Card className="bg-white dark:bg-gray-900">
            <CardHeader>
              <CardTitle className="flex items-center text-xl text-gray-900 dark:text-white">
                <AlertTriangle className="h-5 w-5 mr-2 text-primary" />
                Security Notifications
              </CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">
                Control how you want to be notified about security events
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Email Notifications</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Receive notifications about security events via email
                    </p>
                  </div>
                  <Switch
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                  />
                </div>
                
                <div className="flex items-center justify-between py-2">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">Login Alerts</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Get notified when someone logs into your account from a new device
                    </p>
                  </div>
                  <Switch
                    checked={loginAlerts}
                    onCheckedChange={setLoginAlerts}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white dark:bg-gray-900">
            <CardHeader>
              <CardTitle className="flex items-center text-xl text-gray-900 dark:text-white">
                <Smartphone className="h-5 w-5 mr-2 text-primary" />
                Devices & Sessions
              </CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">
                Manage devices that are currently logged into your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex items-center space-x-4">
                    <div className="bg-gray-100 p-2 rounded-full dark:bg-gray-800">
                      <Smartphone className="h-6 w-6 text-gray-500" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">iPhone 13</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">New York, USA · Current Device</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" disabled>
                    Current
                  </Button>
                </div>
                
                <div className="flex items-center justify-between py-4 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex items-center space-x-4">
                    <div className="bg-gray-100 p-2 rounded-full dark:bg-gray-800">
                      <Smartphone className="h-6 w-6 text-gray-500" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">MacBook Pro</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">New York, USA · Last active: 2 hours ago</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Log Out
                  </Button>
                </div>
                
                <div className="flex items-center justify-between py-4">
                  <div className="flex items-center space-x-4">
                    <div className="bg-gray-100 p-2 rounded-full dark:bg-gray-800">
                      <Smartphone className="h-6 w-6 text-gray-500" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">Windows PC</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Chicago, USA · Last active: 5 days ago</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Log Out
                  </Button>
                </div>
              </div>
              
              <div className="mt-6">
                <Button variant="outline" className="w-full">
                  Log Out of All Devices
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <UserFooter />
    </div>
  );
};

export default SecuritySettings;
