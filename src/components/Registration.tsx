import React, { useState } from 'react';
import { Dumbbell, User, Lock } from 'lucide-react';
import { Button } from './Button';
import { Input } from './Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './Card';

interface RegistrationProps {
  onSignUp: (username: string, password: string) => void;
  onLogin?: () => void;
}

export const Registration: React.FC<RegistrationProps> = ({ onSignUp, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ username?: string; password?: string; confirmPassword?: string }>({});

  const validateUsername = (value: string): boolean => {
    // Alphanumeric only
    const alphanumericRegex = /^[a-zA-Z0-9]+$/;
    return alphanumericRegex.test(value) && value.length >= 3 && value.length <= 20;
  };

  const validatePassword = (value: string): boolean => {
    return value.length >= 6;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { username?: string; password?: string; confirmPassword?: string } = {};

    // Validate username
    if (!username.trim()) {
      newErrors.username = 'Username is required';
    } else if (!validateUsername(username)) {
      newErrors.username = 'Username must be 3-20 characters, alphanumeric only';
    }

    // Validate password
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (!validatePassword(password)) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Validate password confirmation
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    onSignUp(username.trim(), password);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Side - App Name & Design */}
      <div className="hidden lg:flex flex-col items-center justify-center p-12 bg-background border-r border-border relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `repeating-linear-gradient(
              45deg,
              transparent,
              transparent 10px,
              currentColor 10px,
              currentColor 20px
            )`,
          }} />
        </div>

        {/* Fitness Icons Pattern */}
        <div className="absolute inset-0 flex items-center justify-center opacity-5">
          <div className="grid grid-cols-8 gap-8">
            {Array.from({ length: 64 }).map((_, i) => (
              <Dumbbell key={i} className="h-6 w-6" />
            ))}
          </div>
        </div>

        <div className="relative z-10 text-center space-y-8">
          <div className="flex items-center justify-center gap-4 mb-8">
            <Dumbbell className="h-16 w-16" />
            <h1 className="text-6xl font-light tracking-tight">FitTrack</h1>
          </div>
          <p className="text-lg text-muted-foreground uppercase tracking-wider">
            Transform Your Fitness Journey
          </p>
          <div className="space-y-4 pt-8">
            <div className="flex items-center gap-4 justify-center">
              <div className="h-px w-24 bg-foreground" />
              <span className="text-xs uppercase tracking-wider text-muted-foreground">
                Plan • Track • Achieve
              </span>
              <div className="h-px w-24 bg-foreground" />
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Registration Form */}
      <div className="flex items-center justify-center p-8 lg:p-12 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile App Name */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Dumbbell className="h-8 w-8" />
              <h1 className="text-3xl font-light tracking-tight">FitTrack</h1>
            </div>
          </div>

          <Card className="border-0">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-light tracking-tight mb-2">
                Create Account
              </CardTitle>
              <CardDescription>
                Sign up to start your fitness journey
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                    Username
                  </label>
                  <div className="relative">
                    <User className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ml-3" />
                    <Input
                      type="text"
                      value={username}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Only allow alphanumeric
                        if (value === '' || /^[a-zA-Z0-9]+$/.test(value)) {
                          setUsername(value);
                          if (errors.username) {
                            setErrors(prev => ({ ...prev, username: undefined }));
                          }
                        }
                      }}
                      placeholder="Enter username"
                      className={`pl-10 ${errors.username ? 'border-destructive' : ''}`}
                      maxLength={20}
                    />
                  </div>
                  {errors.username && (
                    <p className="text-xs text-destructive mt-1">{errors.username}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Alphanumeric only, 3-20 characters
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ml-3" />
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) {
                          setErrors(prev => ({ ...prev, password: undefined }));
                        }
                      }}
                      placeholder="Enter password"
                      className={`pl-10 ${errors.password ? 'border-destructive' : ''}`}
                    />
                  </div>
                  {errors.password && (
                    <p className="text-xs text-destructive mt-1">{errors.password}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Minimum 6 characters
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ml-3" />
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword) {
                          setErrors(prev => ({ ...prev, confirmPassword: undefined }));
                        }
                      }}
                      placeholder="Confirm password"
                      className={`pl-10 ${errors.confirmPassword ? 'border-destructive' : ''}`}
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs text-destructive mt-1">{errors.confirmPassword}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full !normal-case !tracking-normal"
                  size="lg"
                >
                  Sign Up
                </Button>

                {onLogin && (
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={onLogin}
                        className="font-medium hover:underline"
                      >
                        Sign In
                      </button>
                    </p>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

