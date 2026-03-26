import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Bug, User, Mail, Lock, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../services/api';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Tester');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { strength: 0, label: '', color: '' };
    if (password.length < 6) return { strength: 33, label: 'Weak', color: 'bg-[#DC3545]' };
    if (password.length < 10) return { strength: 66, label: 'Medium', color: 'bg-[#FFC107]' };
    return { strength: 100, label: 'Strong', color: 'bg-[#28A745]' };
  };

  const passwordStrength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!agreeToTerms) {
      toast.error('Please agree to the terms and conditions');
      return;
    }

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const success = await register(name, email, password, role);
    if (success) {
      toast.success('Account created successfully! Welcome aboard!');
      navigate('/dashboard');
    } else {
      toast.error('Registration failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Blue Gradient */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0D6EFD] to-[#0A58CA] items-center justify-center p-12 relative overflow-hidden"
      >
        {/* Animated background shapes */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [0, -90, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"
        />

        <div className="text-center text-white max-w-md relative z-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
          >
            <Bug className="w-24 h-24 mx-auto mb-6 drop-shadow-lg" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl font-bold mb-4"
          >
            Professional Bug Tracking System
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-lg opacity-90"
          >
            Join our platform to track and resolve bugs efficiently
          </motion.p>
          
          {/* Abstract illustration with animation */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.2 }}
            transition={{ delay: 0.6 }}
            className="mt-12"
          >
            <svg viewBox="0 0 400 300" className="w-full">
              <motion.circle 
                cx="100" cy="150" r="60" fill="white"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              <motion.circle 
                cx="300" cy="150" r="80" fill="white"
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
              />
              <motion.rect 
                x="150" y="100" width="100" height="100" fill="white" rx="10"
                animate={{ rotate: [0, 5, 0] }}
                transition={{ duration: 5, repeat: Infinity }}
              />
            </svg>
          </motion.div>
        </div>
      </motion.div>

      {/* Right Side - Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden mb-8 text-center">
            <Bug className="w-16 h-16 mx-auto text-[#0D6EFD] mb-4" />
            <h1 className="text-2xl font-bold text-[#212529]">Bug Tracker</h1>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-3xl font-bold text-[#212529] mb-2">Create Account</h2>
            <p className="text-[#6C757D] mb-8">Sign up to get started with Bug Tracker</p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <label className="block text-sm font-medium text-[#212529] mb-2">
                Full Name
              </label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6C757D] transition-colors group-focus-within:text-[#0D6EFD]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 pl-11 pr-4 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all"
                  placeholder="Enter your full name"
                  required
                />
              </div>
            </motion.div>

            {/* Email */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <label className="block text-sm font-medium text-[#212529] mb-2">
                Email Address
              </label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6C757D] transition-colors group-focus-within:text-[#0D6EFD]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 pl-11 pr-4 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </motion.div>

            {/* Password */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <label className="block text-sm font-medium text-[#212529] mb-2">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6C757D] transition-colors group-focus-within:text-[#0D6EFD]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 pl-11 pr-4 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all"
                  placeholder="Create a password"
                  required
                />
              </div>
              
              {/* Password Strength Indicator */}
              {password && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-2"
                >
                  <div className="h-2 bg-[#DEE2E6] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${passwordStrength.strength}%` }}
                      className={`h-full ${passwordStrength.color} transition-all duration-500`}
                    />
                  </div>
                  <p className="text-xs text-[#6C757D] mt-1 flex items-center gap-1">
                    {passwordStrength.strength === 100 && <CheckCircle2 className="w-3 h-3 text-[#28A745]" />}
                    {passwordStrength.label}
                  </p>
                </motion.div>
              )}
            </motion.div>

            {/* Role Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <label className="block text-sm font-medium text-[#212529] mb-3">
                Select Role
              </label>
              <div className="space-y-3">
                {[
                  { value: 'Tester', label: 'Tester / QA', color: 'text-[#FD7E14]' },
                  { value: 'Developer', label: 'Developer', color: 'text-[#28A745]' },
                  { value: 'Admin', label: 'Administrator', color: 'text-[#0D6EFD]' }
                ].map((roleOption) => (
                  <motion.label 
                    key={roleOption.value}
                    whileHover={{ scale: 1.02, x: 5 }}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      role === roleOption.value 
                        ? 'border-[#0D6EFD] bg-[#E7F3FF]' 
                        : 'border-[#DEE2E6] hover:border-[#0D6EFD]/50 hover:bg-[#F8F9FA]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={roleOption.value}
                      checked={role === roleOption.value}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-4 h-4 text-[#0D6EFD] focus:ring-[#0D6EFD]"
                    />
                    <span className={`text-sm font-medium ${roleOption.color}`}>
                      {roleOption.label}
                    </span>
                  </motion.label>
                ))}
              </div>
            </motion.div>

            {/* Terms Checkbox */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <label className="flex items-start gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={agreeToTerms}
                  onChange={(e) => setAgreeToTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-[#DEE2E6] text-[#0D6EFD] focus:ring-[#0D6EFD]"
                />
                <span className="text-sm text-[#6C757D] group-hover:text-[#212529] transition-colors">
                  I agree to the{' '}
                  <Link to="#" className="text-[#0D6EFD] hover:text-[#0A58CA] hover:underline">
                    terms and conditions
                  </Link>
                </span>
              </label>
            </motion.div>

            {/* Register Button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-[#0D6EFD] hover:bg-[#0A58CA] text-white font-medium rounded-md transition-all hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Register'
              )}
            </motion.button>
          </form>

          {/* Login Link */}
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-6 text-center text-sm text-[#6C757D]"
          >
            Already have an account?{' '}
            <Link to="/" className="text-[#0D6EFD] hover:text-[#0A58CA] hover:underline font-medium transition-colors">
              Login
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
};
