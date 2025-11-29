"use client"
export const dynamic = "force-dynamic"

import type React from "react"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import GoogleButton from "@/components/ui/google-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/components/auth-provider"
import { useLanguage } from "@/components/language-provider"
import { ArrowLeft, Eye, EyeOff } from "lucide-react"

function AuthPageContent() {
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [signupName, setSignupName] = useState("")
  const [signupEmail, setSignupEmail] = useState("")
  const [signupPhone, setSignupPhone] = useState("")
  const [signupPassword, setSignupPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [showSignupPassword, setShowSignupPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loginError, setLoginError] = useState("")
  const [signupError, setSignupError] = useState("")
  const [tab, setTab] = useState<"login" | "signup">("login")
  const { login, signup, signInWithGoogle, isLoading } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()
  const sp = useSearchParams()
  const rawNext = sp?.get("next") || ""
  const nextPath = rawNext.startsWith("/") ? rawNext : "/"

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError("")

    try {
      await login(loginEmail, loginPassword)
      router.push(nextPath)
    } catch (err) {
      setLoginError(t("invalidEmailPassword"))
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setSignupError("")

    if (signupPassword !== confirmPassword) {
      setSignupError(t("passwordsDoNotMatch"))
      return
    }

    if (signupPassword.length < 6) {
      setSignupError(t("passwordMinLength"))
      return
    }

    try {
      const result = await signup(signupName, signupEmail, signupPhone, signupPassword)
      if (result.pending) {
        const np = nextPath && nextPath !== "/" ? `&next=${encodeURIComponent(nextPath)}` : ""
        router.push(`/auth/verify?email=${encodeURIComponent(result.email || signupEmail)}${np}`)
        return
      }
      router.push(nextPath)
    } catch (err: any) {
      const msg = err?.message || t("failedToCreateAccount")
      setSignupError(msg)
      if (/already registered/i.test(msg) || /already in use/i.test(msg)) {
        setLoginEmail(signupEmail)
        setTab("login")
      }
    }
  }

  return (
      <div className="relative min-h-screen flex items-center justify-center bg-muted/50 p-4">
      <Link
        href="/"
        className="absolute top-6 left-6 flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors focus-ring rounded"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("backToHome")}
      </Link>
      <Card className="w-full max-w-md rounded-2xl shadow-xl animate-fade-in-up">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="font-display text-2xl font-bold text-foreground">{t("brand")} Store</span>
          </div>
          <CardTitle className="text-xl">{t("welcomeBack")}</CardTitle>
          <CardDescription>{t("signInDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">{t("signIn")}</TabsTrigger>
              <TabsTrigger value="signup">{t("signUp")}</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                {loginError && (
                  <Alert variant="destructive">
                    <AlertDescription>{loginError}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="login-email">{t("email")}</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder={t("enterEmail")}
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">{t("password")}</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showLoginPassword ? "text" : "password"}
                      placeholder={t("enterPassword")}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                    >
                      {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Link href="/auth/forgot-password" className="text-sm text-primary hover:underline">
                    {t("forgotPassword")}
                  </Link>
                </div>

                <Button type="submit" className="w-full focus-ring" disabled={isLoading}>
                  {isLoading ? t("signingIn") : t("signIn")}
                </Button>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">{t("or")}</span>
                  </div>
                </div>

                <GoogleButton
                  label={t("continueWithGoogle")}
                  disabled={isLoading}
                  onClick={async () => {
                    try {
                      await signInWithGoogle()
                      router.push(nextPath)
                    } catch (e: any) {
                      setLoginError(e.message || t("googleSignInFailed"))
                    }
                  }}
                />
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                {signupError && (
                  <Alert variant="destructive">
                    <AlertDescription>{signupError}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="signup-name">{t("fullName")}</Label>
                  <Input
                    id="signup-name"
                    type="text"
                    placeholder={t("enterFullName")}
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">{t("email")}</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder={t("enterEmail")}
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-phone">{t("phoneNumber")}</Label>
                  <Input
                    id="signup-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    pattern="^(\\+)?[0-9][0-9 -]{6,19}$"
                    title={t("phoneFormat")}
                    placeholder={t("enterPhoneNumber")}
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">{t("phoneFormat")}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">{t("password")}</Label>
                  <div className="relative">
                    <Input
                      id="signup-password"
                      type={showSignupPassword ? "text" : "password"}
                      placeholder={t("createPassword")}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowSignupPassword(!showSignupPassword)}
                    >
                      {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password">{t("confirmPassword")}</Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder={t("confirmPasswordPlaceholder")}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Button type="submit" className="w-full focus-ring" disabled={isLoading}>
                  {isLoading ? t("creatingAccount") : t("createAccount")}
                </Button>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">{t("or")}</span>
                  </div>
                </div>

                <GoogleButton
                  label={t("continueWithGoogle")}
                  disabled={isLoading}
                  onClick={async () => {
                    try {
                      await signInWithGoogle()
                      router.push(nextPath)
                    } catch (e: any) {
                      setSignupError(e.message || t("googleSignInFailed"))
                    }
                  }}
                />
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <AuthPageContent />
    </Suspense>
  )
}
