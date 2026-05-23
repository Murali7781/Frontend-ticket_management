'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'next/navigation';
import { apiService } from '../../services/api';
import { 
  User as UserIcon, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Sparkles,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { motion } from 'framer-motion';

// Schema validation using Zod
const registerSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  role: z.enum(['Admin', 'Agent', 'User'], { description: 'Select a profile role' }),
});

type RegisterSchemaType = z.infer<typeof registerSchema>;

export default function RegisterForm() {c
  const router = useRouter();
  const { login } = useAuthStore();
  
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', role: 'User' }
  });

  const onSubmit = async (data: RegisterSchemaType) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const response = await apiService.auth.register(data);
      if (response.success && response.token && response.user) {
        login(response.token, response.user);
        router.push('/dashboard');
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      setSubmitError(err.message || 'Registration failed. Email might already be taken.');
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
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/15 transition-all duration-500 -z-10" />

      {/* Form branding */}
      <div className="text-center space-y-2">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center mx-auto shadow-md shadow-primary/10">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <h2 className="text-xl font-black text-foreground tracking-tight">Create Workspace</h2>
        <p className="text-xs text-muted-foreground font-semibold">Deploy a support agent or user profile</p>
      </div>

      {submitError && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 flex-shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name */}
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Full Name</label>
          <div className="relative">
            <UserIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="John Doe"
              {...register('name')}
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-card/40 text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-1 focus:ring-primary transition-all ${
                errors.name ? 'border-destructive/40 focus:ring-destructive' : 'border-border'
              }`}
            />
          </div>
          {errors.name && (
            <p className="text-[10px] text-destructive font-bold">{errors.name.message}</p>
          )}
        </div>

        {/* Email */}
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

        <div className="grid grid-cols-2 gap-4">
          {/* Password */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••"
                {...register('password')}
                className={`w-full pl-9 pr-8 py-2.5 rounded-xl border bg-card/40 text-xs text-foreground placeholder-muted-foreground outline-none focus:ring-1 focus:ring-primary transition-all ${
                  errors.password ? 'border-destructive/40 focus:ring-destructive' : 'border-border'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-3.5 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-[10px] text-destructive font-bold">{errors.password.message}</p>
            )}
          </div>

          {/* Role selector dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-muted-foreground tracking-wider">Account Role</label>
            <select
              {...register('role')}
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-card/40 text-xs text-foreground cursor-pointer outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="User">Regular User</option>
              <option value="Agent">Support Agent</option>
              <option value="Admin">Administrator</option>
            </select>
            {errors.role && (
              <p className="text-[10px] text-destructive font-bold">{errors.role.message}</p>
            )}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold text-xs shadow-lg shadow-primary/10 transition-all duration-200"
        >
          {isSubmitting ? (
            <RefreshCw className="w-4.5 h-4.5 animate-spin" />
          ) : (
            <>
              <span>Register Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="text-center pt-2 text-xs font-semibold text-muted-foreground">
        <span>Already have an account? </span>
        <button onClick={() => router.push('/login')} className="text-primary font-extrabold hover:underline">Sign In</button>
      </div>
    </motion.div>
  );
}
