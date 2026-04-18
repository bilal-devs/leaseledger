import { login, signup } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default async function LoginPage(
  props: {
    searchParams: Promise<{ message: string }>
  }
) {
  const searchParams = await props.searchParams
  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top_left,_var(--color-primary),_transparent),radial-gradient(ellipse_at_bottom_right,_var(--color-accent),_transparent)] bg-slate-900 p-4">
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
      
      <div className="w-full max-w-md backdrop-blur-xl bg-white/10 dark:bg-black/20 rounded-2xl shadow-2xl border border-white/20 p-8 relative z-10">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg mb-4 rotate-3 hover:rotate-0 transition-transform duration-300">
            <span className="text-3xl font-bold text-white">L</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2">LeaseLedger</h1>
          <p className="text-emerald-100/60 text-sm font-medium">Elevating Property Management</p>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-black/20 p-1 rounded-xl border border-white/10">
            <TabsTrigger 
              value="login" 
              className="rounded-lg data-[state=active]:bg-emerald-500 data-[state=active]:text-white transition-all text-emerald-100/70"
            >
              Portal Login
            </TabsTrigger>
            <TabsTrigger 
              value="signup"
              className="rounded-lg data-[state=active]:bg-emerald-500 data-[state=active]:text-white transition-all text-emerald-100/70"
            >
              Sign Up
            </TabsTrigger>
          </TabsList>

          {searchParams?.message && (
            <div className="bg-amber-500/20 border border-amber-500/40 text-amber-200 p-4 rounded-xl mb-6 text-sm flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"></span>
              {searchParams.message}
            </div>
          )}

          <TabsContent value="login" className="animate-in fade-in zoom-in-95 duration-300">
            <form className="space-y-5" method="post">
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-emerald-50/80 ml-1">Email Address</Label>
                <Input 
                  id="login-email" 
                  name="email" 
                  type="email" 
                  placeholder="name@company.com" 
                  required 
                  className="bg-black/20 border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500/50 h-12"
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <Label htmlFor="login-password" className="text-emerald-50/80">Password</Label>
                  <button type="button" className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors">Forgot Password?</button>
                </div>
                <Input 
                  id="login-password" 
                  name="password" 
                  type="password" 
                  required 
                  className="bg-black/20 border-white/10 text-white focus:border-emerald-500/50 h-12"
                />
              </div>
              <Button type="submit" formAction={login} className="w-full h-12 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-lg shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all">
                Sign In
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="animate-in fade-in zoom-in-95 duration-300">
            <form className="space-y-5" method="post">
              <div className="space-y-2">
                <Label htmlFor="signup-name" className="text-emerald-50/80 ml-1">Full Name</Label>
                <Input id="signup-name" name="full_name" placeholder="John Doe" required className="bg-black/20 border-white/10 text-white placeholder:text-white/20 h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email" className="text-emerald-50/80 ml-1">Email Address</Label>
                <Input id="signup-email" name="email" type="email" placeholder="john@company.com" required className="bg-black/20 border-white/10 text-white placeholder:text-white/20 h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password" className="text-emerald-50/80 ml-1">Password</Label>
                <Input id="signup-password" name="password" type="password" required className="bg-black/20 border-white/10 text-white h-12" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role" className="text-emerald-50/80 ml-1">Account Type</Label>
                <Select name="role" defaultValue="TENANT">
                  <SelectTrigger className="bg-black/20 border-white/10 text-white h-12">
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10 text-white">
                    <SelectItem value="OWNER">Property Owner</SelectItem>
                    <SelectItem value="TENANT">Tenant</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" formAction={signup} className="w-full h-12 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-lg shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all">
                Create Account
              </Button>
            </form>
          </TabsContent>
        </Tabs>
        
        <p className="mt-8 text-center text-xs text-emerald-100/30 font-medium uppercase tracking-widest">
          Secure Banking Grade Encryption
        </p>
      </div>
    </div>
  )
}
