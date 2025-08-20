"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Car, Eye, EyeOff, Shield, Users } from "lucide-react"
import { useForm } from "@/hooks/use-form"
import { useAuth } from "@/hooks/use-auth"
import { ValidationSchema } from "@/lib/services/interfaces"

interface LoginFormData {
  email: string
  password: string
}

const loginValidationSchema: ValidationSchema = {
  email: [
    { type: 'required', message: 'Email is required' },
    { type: 'email', message: 'Please enter a valid email address' }
  ],
  password: [
    { type: 'required', message: 'Password is required' },
    { type: 'minLength', value: 3, message: 'Password must be at least 3 characters' }
  ]
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = React.useState(false)
  const router = useRouter()
  const { login: authLogin, loading: authLoading } = useAuth()

  const {
    values,
    errors,
    isSubmitting,
    setValue,
    handleSubmit,
    setValues
  } = useForm<LoginFormData>({
    initialValues: { email: '', password: '' },
    validationSchema: loginValidationSchema,
    onSubmit: async (formData) => {
      await authLogin(formData.email, formData.password)
      
      // Redirect will be handled by auth service
      // Admin goes to /dashboard/master, Service goes to /dashboard/service
    }
  })

  const quickLogin = React.useCallback((userType: 'admin' | 'service') => {
    const credentials = {
      admin: { email: 'admin@admin.com', password: 'admin' },
      service: { email: 'service@service.com', password: 'service' }
    }
    
    setValues(credentials[userType])
  }, [setValues])

  // Redirect authenticated users
  React.useEffect(() => {
    if (!authLoading && window.localStorage.getItem('user')) {
      const user = JSON.parse(window.localStorage.getItem('user') || '{}')
      if (user.role === 'admin') {
        router.push('/dashboard/master')
      } else if (user.role === 'service') {
        router.push('/dashboard/service')
      }
    }
  }, [authLoading, router])

  const isLoading = authLoading || isSubmitting

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-8">
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-br from-primary to-primary/80 p-4 rounded-2xl shadow-lg">
                <Car className="h-10 w-10 text-primary-foreground" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">Shubh Hyundai</CardTitle>
            <CardDescription className="text-gray-600 text-base">
              Dashboard Login Portal
              <br />
              <span className="text-sm text-muted-foreground">Secure access to your dealership data</span>
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={values.email}
                  onChange={(e) => setValue('email', e.target.value)}
                  className="h-11 bg-white/50 border-gray-200 focus:border-primary focus:ring-primary"
                  disabled={isLoading}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={values.password}
                    onChange={(e) => setValue('password', e.target.value)}
                    className="h-11 bg-white/50 border-gray-200 focus:border-primary focus:ring-primary pr-10"
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-11 px-3 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
              </div>

              {Object.keys(errors).length > 0 && (
                <Alert variant="destructive" className="bg-red-50 border-red-200">
                  <AlertDescription className="text-red-800">
                    Please fix the errors above to continue.
                  </AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Signing in...
                  </div>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-muted-foreground">Quick Access</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => quickLogin("admin")}
                className="h-11 bg-white/50 border-gray-200 hover:bg-gray-50 transition-colors"
                disabled={isLoading}
              >
                <Shield className="h-4 w-4 mr-2" />
                Admin
              </Button>
              <Button
                variant="outline"
                onClick={() => quickLogin("service")}
                className="h-11 bg-white/50 border-gray-200 hover:bg-gray-50 transition-colors"
                disabled={isLoading}
              >
                <Users className="h-4 w-4 mr-2" />
                Service
              </Button>
            </div>

            <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
              <p className="text-sm font-medium text-gray-700 mb-3 text-center">Demo Credentials</p>
              <div className="text-xs text-gray-600 space-y-2">
                <div className="flex justify-between items-center p-2 bg-white/60 rounded-lg">
                  <span className="font-medium">Admin Access:</span>
                  <span className="font-mono">admin@admin.com / admin</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-white/60 rounded-lg">
                  <span className="font-medium">Service Access:</span>
                  <span className="font-mono">service@service.com / service</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Powered by Shubh Hyundai Dashboard System
            <br />
            Secure • Reliable • Efficient
          </p>
        </div>
      </div>
    </div>
  )
}
