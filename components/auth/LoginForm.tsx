'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'next/navigation';
import { apiService } from '../../services/api';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Sparkles,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

// Schema validation using Zod
const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

type LoginSchemaType = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const { login } = useAuthStore();
  
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });

  const onSubmit = async (data: LoginSchemaType) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const response = await apiService.auth.login(data);
      if (response.success && response.token && response.user) {
        login(response.token, response.user);
        router.push('/dashboard');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setSubmitError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-md p-8 rounded-3xl border border-border bg-card/60 backdrop-blur-md shadow-2xl glass-panel relative overflow-hidden group space-y-6"
    >
      {/* Decorative radial glows */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/15 transition-all duration-500 -z-10" />

      {/* Form header branding */}
      <div className="text-center space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center mx-auto shadow-md shadow-primary/10">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <h2 className="text-xl font-black text-foreground tracking-tight">OmniDesk Portal</h2>
        <p className="text-xs text-muted-foreground font-semibold">Sign in to manage support tickets</p>
      </div>

      {submitError && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email Address */}
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <input
              type="email"
              placeholder="you@saas.com"
              {...register('email')}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-card/40 text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-1 focus:ring-primary transition-all ${
                errors.email ? 'border-destructive/40 focus:ring-destructive' : 'border-border'
              }`}
            />
          </div>
          {errors.email && (
            <p className="text-[10px] text-destructive font-bold">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Password</label>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              {...register('password')}
              className={`w-full pl-10 pr-10 py-2.5 rounded-xl border bg-card/40 text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-1 focus:ring-primary transition-all ${
                errors.password ? 'border-destructive/40 focus:ring-destructive' : 'border-border'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-[10px] text-destructive font-bold">{errors.password.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold text-xs shadow-lg shadow-primary/10 transition-all duration-200"
        >
          {isSubmitting ? (
            <RefreshCw className="w-4.5 h-4.5 animate-spin" />
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Pre-seeded Credentials testing panel helper */}
      <div className="p-3 bg-muted/40 border border-border rounded-2xl text-[10px] text-muted-foreground space-y-1.5 font-semibold">
        <p className="text-foreground font-bold">Instantly log in with pre-seeded accounts:</p>
        <p>Admin: <code className="text-primary font-bold">admin@saas.com</code> / password: <code className="text-foreground">password123</code></p>
        <p>Agent: <code className="text-primary font-bold">agent@saas.com</code> / password: <code className="text-foreground">password123</code></p>
        <p>User:  <code className="text-primary font-bold">user@saas.com</code>  / password: <code className="text-foreground">password123</code></p>
      </div>

      <div className="text-center pt-2 text-xs font-semibold text-muted-foreground">
        <span>Don&apos;t have an account? </span>
        <button onClick={() => router.push('/register')} className="text-primary font-extrabold hover:underline">Sign Up</button>
      </div>
    </motion.div>
  );
}
