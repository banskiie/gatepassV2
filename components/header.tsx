"use client"
import React, { useState, useTransition } from "react"
import { SidebarTrigger } from "./ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { User } from "lucide-react"
import { signOut } from "next-auth/react"
import {
  Dialog,
  DialogHeader,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter,
} from "./ui/dialog"
import { useSession } from "next-auth/react"
import { Label } from "./ui/label"
import { useChangePassword } from "@/modules/auth/hooks"
import { ChangePasswordSchema } from "@/modules/auth/validation"
import z from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form"
import { Input } from "./ui/input"
import { IUser } from "@/modules/user/interfaces"
import { ObjectId } from "mongoose"
import { toast } from "sonner"
import ViewDialog from "@/app/(auth)/user/dialogs/view"

function MyProfile({ user }: { user: IUser }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(e) => e.preventDefault()}
          className="w-full"
        >
          My Profile
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle>My Profile</DialogTitle>
          <DialogDescription>Current User Information</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-0.5">
            <Label>Full Name</Label>
            <span className="block text-muted-foreground text-sm">
              {user?.firstName} {user?.lastName}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <Label>Username</Label>
            <span className="block text-muted-foreground text-sm">
              {user?.username}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <Label>Email</Label>
            <span className="block text-muted-foreground text-sm">
              {user?.email}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <Label>Role</Label>
            <span className="block text-muted-foreground text-sm uppercase font-bold">
              {user?.role}
            </span>
          </div>
          {user?.approverType.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Approver Type</Label>
              <span className="block text-muted-foreground text-sm capitalize">
                {user?.approverType.join(", ")}
              </span>
            </div>
          ) : null}
          {user?.endorserType.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Endorser Type</Label>
              <span className="block text-muted-foreground text-sm capitalize">
                {user?.endorserType.join(", ")}
              </span>
            </div>
          ) : null}
          {user?.approvers.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Approvers ({user?.approvers.length})</Label>
              <span className="block text-muted-foreground text-sm">
                {user?.approvers
                  .map((a: any) => `${a.firstName} ${a.lastName}`)
                  .join(", ")}
              </span>
            </div>
          ) : null}
          {user?.endorsers.length ? (
            <div className="flex flex-col gap-0.5 col-span-2">
              <Label>Endorsers ({user?.endorsers.length})</Label>
              <span className="block text-muted-foreground text-sm">
                {user?.endorsers
                  .map((e: any) => `${e.firstName} ${e.lastName}`)
                  .join(", ")}
              </span>
            </div>
          ) : null}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ChangePassword({ id }: { id: ObjectId }) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [changePassword] = useChangePassword()
  const form = useForm<z.infer<typeof ChangePasswordSchema>>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      newPassword: "",
    },
  })

  const onSubmit = (payload: z.infer<typeof ChangePasswordSchema>) =>
    startTransition(async () => {
      try {
        const res: any = await changePassword({
          variables: {
            _id: id,
            ...payload,
          },
        })

        if (res?.data?.changePassword?.ok) {
          toast.success(res?.data?.changePassword?.message)
          onClose()
        }
      } catch (error: any) {
        console.error(error)
      }
    })

  const onClose = () => {
    form.reset()
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DropdownMenuItem
          onSelect={(e) => e.preventDefault()}
          className="w-full"
        >
          Change Password
        </DropdownMenuItem>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change Password</DialogTitle>
          <DialogDescription>Update your password</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            className="flex flex-col gap-4"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <div className="flex flex-col gap-2.5">
              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-primary">New Password</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        onChange={field.onChange}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button
                  variant="outline"
                  type="button"
                  onClick={onClose}
                  disabled={isPending}
                >
                  Close
                </Button>
              </DialogClose>
              <Button disabled={isPending}>Submit</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

function ProfileMenu() {
  const session = useSession()
  const user = (session as any)?.data?.user

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="rounded-full bg-primary/60 h-8 w-8" size="sm">
          <User className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-36" align="start" side="left">
        <DropdownMenuLabel className="font-bold">My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <ViewDialog id={user?._id} label="My Profile" />
          <ChangePassword id={user?._id} />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut()}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function Header() {
  return (
    <div className="h-11 flex items-center justify-between px-2">
      <SidebarTrigger />
      <ProfileMenu />
    </div>
  )
}
