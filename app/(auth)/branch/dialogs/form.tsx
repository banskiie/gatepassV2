"use client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { PlusCircle } from "lucide-react"
import { useTransition, useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
  useCreateBranch,
  useFetchBranch,
  useUpdateBranch,
} from "@/modules/branch/hooks"
import { BranchSchema } from "@/modules/branch/validation"

const FormDialog = ({ id, refetch }: { id?: string; refetch?: () => void }) => {
  const [open, setOpen] = useState<boolean>(false)
  const [isPending, startTransition] = useTransition()
  const { data, loading } = useFetchBranch(id || undefined)
  const [create] = useCreateBranch()
  const [update] = useUpdateBranch()

  const form = useForm<z.infer<typeof BranchSchema>>({
    resolver: zodResolver(BranchSchema),
    defaultValues: {
      name: "",
      address: "",
    },
  })

  useEffect(() => {
    if (data) form.reset(data.fetchBranch)
  }, [data, form])

  const onSubmit = (payload: z.infer<typeof BranchSchema>) =>
    startTransition(async () => {
      try {
        const res = id
          ? await update({ variables: { input: { _id: id, ...payload } } })
          : await create({ variables: { input: payload } })
        if (res) {
          onClose()
          refetch?.()
        }
      } catch (error: any) {
        console.error(error)
        throw new Error(error?.message || "Something went wrong.")
      }
    })

  const onClose = () => {
    form.reset()
    setOpen(false)
  }

  return (
    <Dialog modal open={open} onOpenChange={setOpen}>
      {id ? (
        <DialogTrigger asChild>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            Edit
          </DropdownMenuItem>
        </DialogTrigger>
      ) : (
        <DialogTrigger asChild>
          <Button variant="outline">
            <PlusCircle />
            Add Branch
          </Button>
        </DialogTrigger>
      )}
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        showCloseButton={false}
        loading={loading}
      >
        <DialogHeader>
          <DialogTitle>Branch Form</DialogTitle>
          <DialogDescription>
            Fields marked with a are required.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col gap-3 mt-2 mb-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Name"
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Address"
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

export default FormDialog
