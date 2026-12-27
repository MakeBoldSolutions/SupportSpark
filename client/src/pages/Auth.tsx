import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { accountRequestSchema, newPasswordSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, Redirect } from "wouter";

type Auth = ReturnType<typeof useAuth>;

export default function AuthPage() {
  const auth = useAuth();
  const [isResetting, setIsResetting] = useState(false);

  if (auth.user) {
    return <Redirect to="/dashboard" />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-serif text-primary">
            <Link href="/">SupportSpark</Link>
          </CardTitle>
          <CardDescription>
            A safe space for sharing life&apos;s challenges together.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isResetting ? (
            <ResetForm mutation={auth.resetMutation} onDone={() => setIsResetting(false)} />
          ) : (
            <Tabs defaultValue="login">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <LoginForm mutation={auth.loginMutation} />
                <Button variant="link" className="w-full mt-2" onClick={() => setIsResetting(true)}>
                  Forgot your password?
                </Button>
              </TabsContent>

              <TabsContent value="register">
                {auth.registerMutation.isSuccess ? (
                  <div role="status" className="text-center space-y-2 py-6">
                    <p className="font-medium">Thank you. Your request was sent.</p>
                    <p className="text-sm text-muted-foreground">
                      An administrator approves each account, which can take a few days. We do not
                      send email yet, so please come back and try to log in.
                    </p>
                  </div>
                ) : (
                  <RegisterForm mutation={auth.registerMutation} />
                )}
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function LoginForm({ mutation }: { mutation: Auth["loginMutation"] }) {
  const form = useForm({ defaultValues: { email: "", password: "" } });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  autoComplete="username"
                  placeholder="you@example.com"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Logging in..." : "Login"}
        </Button>
      </form>
    </Form>
  );
}

function RegisterForm({ mutation }: { mutation: Auth["registerMutation"] }) {
  const form = useForm<
    z.input<typeof accountRequestSchema>,
    unknown,
    z.output<typeof accountRequestSchema>
  >({
    resolver: zodResolver(accountRequestSchema),
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
      acceptPrivacy: false as unknown as true, // must be ticked to submit
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input autoComplete="given-name" placeholder="Jane" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input autoComplete="family-name" placeholder="Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  autoComplete="username"
                  placeholder="you@example.com"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="new-password" {...field} />
              </FormControl>
              <FormDescription>At least 12 characters.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="acceptPrivacy"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-start gap-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                </FormControl>
                <FormLabel className="leading-snug">I have read the privacy notice</FormLabel>
              </div>
              <Link href="/privacy" className="text-sm text-primary underline">
                Read the privacy notice
              </Link>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Sending..." : "Request Account"}
        </Button>
      </form>
    </Form>
  );
}

const resetSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  code: z.string().trim().min(1, "Enter the code you were given"),
  newPassword: newPasswordSchema,
});

function ResetForm({ mutation, onDone }: { mutation: Auth["resetMutation"]; onDone: () => void }) {
  const form = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: "", code: "", newPassword: "" },
  });
  const fields = [
    { name: "email", label: "Email", type: "email", autoComplete: "username" },
    { name: "code", label: "Reset code", type: "text", autoComplete: "one-time-code" },
    { name: "newPassword", label: "New password", type: "password", autoComplete: "new-password" },
  ] as const;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((data) => mutation.mutate(data, { onSuccess: onDone }))}
        className="space-y-4"
      >
        <p className="text-sm text-muted-foreground">
          Ask the administrator who approved your account for a reset code. It works once, for 24
          hours.
        </p>
        {fields.map(({ name, label, ...input }) => (
          <FormField
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <Input {...input} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          Change Password
        </Button>
        <Button type="button" variant="link" className="w-full" onClick={onDone}>
          Back to login
        </Button>
      </form>
    </Form>
  );
}
