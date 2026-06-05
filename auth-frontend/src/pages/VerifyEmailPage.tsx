import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { useAuth } from '@/context/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

type Status = 'loading' | 'success' | 'error'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState<Status>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      setStatus('error')
      setErrorMessage('Verification token is missing.')
      return
    }

    authApi
      .verifyEmail(token)
      .then((res) => {
        login(res.data.user, res.data.accessToken, res.data.refreshToken)
        setStatus('success')
        setTimeout(() => navigate('/dashboard'), 2000)
      })
      .catch((err: unknown) => {
        const error = err as { response?: { data?: { message?: string } } }
        setErrorMessage(
          error.response?.data?.message || 'Verification failed. The link may have expired.'
        )
        setStatus('error')
      })
  }, [searchParams, login, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <Card className="w-full max-w-md text-center">
        {status === 'loading' && (
          <>
            <CardHeader>
              <div className="mx-auto mb-2 h-12 w-12 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-900" />
              <CardTitle className="text-xl">Verifying your email...</CardTitle>
              <CardDescription>Please wait a moment.</CardDescription>
            </CardHeader>
          </>
        )}

        {status === 'success' && (
          <>
            <CardHeader>
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <CardTitle className="text-xl">Email verified!</CardTitle>
              <CardDescription>
                Your account is now active. Redirecting to dashboard...
              </CardDescription>
            </CardHeader>
          </>
        )}

        {status === 'error' && (
          <>
            <CardHeader>
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <CardTitle className="text-xl">Verification failed</CardTitle>
              <CardDescription>{errorMessage}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Link to="/resend-verification">
                <Button variant="default" className="w-full">Resend verification email</Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" className="w-full">Back to login</Button>
              </Link>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  )
}
