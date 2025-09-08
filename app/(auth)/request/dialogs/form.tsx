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
import { Check, ChevronsUpDown, PlusCircle } from "lucide-react"
import { useTransition, useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useCreateRequest, useUpdateRequest } from "@/modules/request/hooks"
import { RequestSchema } from "@/modules/request/validation"
import { useFetchRequest } from "@/modules/request/hooks"
import { Checkbox } from "@/components/ui/checkbox"
import { useSession } from "next-auth/react"
import { IUser } from "@/modules/user/interfaces"
import { useFetchUserOptions } from "@/modules/user/hooks"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { IOption } from "@/modules/shared/interfaces"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { cn } from "@/lib/utils"
import { useFetchBranchOptions } from "@/modules/branch/hooks"
import { addHours } from "date-fns"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const FormDialog = ({ id, refetch }: { id?: string; refetch?: () => void }) => {
  const { data: session, status }: any = useSession()
  const [open, setOpen] = useState<boolean>(false)
  const [isPending, startTransition] = useTransition()
  const { data, loading: requestLoading } = useFetchRequest(id || undefined)
  // Mutations
  const [create] = useCreateRequest()
  const [update] = useUpdateRequest()
  // User Settings
  const user: IUser = session?.user
  const canCreateGuest =
    user?.role == "admin" || user?.role == "hr" || user?.canCreateForGuest
  const canCreateForAnyone = user?.role == "admin" || user?.role == "hr"
  // Filtered User Options
  const subordinates = [
    ...(user?.approverSubordinates || []),
    ...(user?.endorserSubordinates || []),
  ].map((u: IUser) => u._id.toString())
  // Users
  const { data: userData, loading: userLoading } = useFetchUserOptions()
  const userOptions =
    (canCreateForAnyone
      ? userData?.fetchUserOptions
      : userData?.fetchUserOptions.filter(
          (u: IOption) =>
            subordinates.includes(u.value as string) ||
            u.value === user._id.toString()
        )) || []
  const [openUserOptions, setOpenUserOptions] = useState<boolean>(false)
  // Branches
  const { data: branchData, loading: branchLoading } = useFetchBranchOptions()
  const branchOptions = branchData?.fetchBranchOptions || []
  const [openBranchOptions, setOpenBranchOptions] = useState<boolean>(false)
  // Loading
  const loading = status === "loading" || requestLoading || userLoading

  const form = useForm<z.infer<typeof RequestSchema>>({
    resolver: zodResolver(RequestSchema),
    defaultValues: {
      createdFor: user?._id.toString() || "",
      isGuest: false,
      isBusinessTrip: false,
      guestName: "",
      gatepassType: ["itinerary"],
      startingBranch: user?.branch?._id.toString() || "",
      expectedDeparture: new Date(),
      expectedReturn: new Date(addHours(new Date(), 4)),
      hasItems: false,
      hasVehicle: false,
    },
  })

  // Form Settings
  const isImportantLeave =
    form.watch("gatepassType")?.includes("sick_leave") ||
    form.watch("gatepassType")?.includes("emergency")

  useEffect(() => {
    if (data) {
      const request = data?.fetchRequest
      form.reset({
        ...request,
        createdFor: request.createdFor?._id || "",
        startingBranch: request.startingBranch?._id || "",
        expectedDeparture: new Date(request.expectedDeparture),
        expectedReturn: new Date(request.expectedReturn),
      })
    }
  }, [data, form])

  const onSubmit = (payload: z.infer<typeof RequestSchema>) =>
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
    form.reset({
      // Reset Dates to latest values
      expectedDeparture: new Date(),
      expectedReturn: new Date(addHours(new Date(), 4)),
    })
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
            Add Request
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
          <DialogTitle>Request Form</DialogTitle>
          <DialogDescription>
            Fields marked with a are required.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Tabs defaultValue="info">
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="info">Info</TabsTrigger>
                <TabsTrigger value="gatepass">Gate Pass</TabsTrigger>
              </TabsList>
              <TabsContent value="info">
                <div className="grid grid-cols-2 gap-3 mt-2 mb-4 max-h-3/5">
                  {form.watch("isGuest") ? (
                    <FormField
                      control={form.control}
                      name="guestName"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>Guest Name</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Name"
                              value={field.value}
                              disabled={isPending}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : (
                    <FormField
                      control={form.control}
                      name="createdFor"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>Requested For</FormLabel>
                          <FormControl>
                            <Popover
                              open={openUserOptions}
                              onOpenChange={setOpenUserOptions}
                              modal
                            >
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    disabled={
                                      !canCreateForAnyone &&
                                      !subordinates.length
                                    }
                                    variant="outline"
                                    role="combobox"
                                    className={`w-full flex items-center justify-between font-normal ${
                                      field.value ? "" : "text-muted-foreground"
                                    }`}
                                  >
                                    {field.value
                                      ? userOptions.find(
                                          (t: IOption) =>
                                            t.value === field.value
                                        )?.label
                                      : "Select user"}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="p-0">
                                <Command>
                                  <CommandInput placeholder="Search users..." />
                                  <CommandList>
                                    <CommandGroup heading="Users">
                                      {userOptions.map((t: IOption) => (
                                        <CommandItem
                                          value={t.label}
                                          key={t.value as string}
                                          onSelect={() => {
                                            const selected = userOptions.find(
                                              (to: IOption) =>
                                                to.label === t.label
                                            )?.value
                                            field.onChange(
                                              field.value === selected
                                                ? ""
                                                : selected
                                            )
                                            setOpenUserOptions(false)
                                          }}
                                        >
                                          {t.label}
                                          <Check
                                            className={cn(
                                              "ml-auto",
                                              field.value?.includes(t.value)
                                                ? "opacity-100"
                                                : "opacity-0"
                                            )}
                                          />
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </CommandList>
                                  <CommandEmpty>No user found.</CommandEmpty>
                                </Command>
                              </PopoverContent>
                            </Popover>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  {canCreateGuest ? (
                    <>
                      <FormField
                        control={form.control}
                        name="isGuest"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormControl>
                              <div className="grid grid-cols-2 py-2 gap-3">
                                <div className="flex items-center gap-2.5">
                                  <Checkbox
                                    checked={field.value}
                                    onCheckedChange={(checked: boolean) => {
                                      field.onChange(checked)
                                      form.setValue("guestName", "")
                                      form.setValue("createdFor", "")
                                    }}
                                  />
                                  <div className="flex flex-col">
                                    <FormLabel className="text-amber-600">
                                      Guest
                                    </FormLabel>
                                    <span className="text-muted-foreground text-xs">
                                      This user has no account.
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2.5">
                                  <Checkbox
                                    checked={(
                                      form.watch("gatepassType") || []
                                    ).includes("emergency")}
                                    onCheckedChange={(checked: boolean) => {
                                      if (checked) {
                                        form.setValue("gatepassType", [
                                          "emergency",
                                        ])
                                      } else {
                                        form.setValue("gatepassType", [
                                          "itinerary",
                                        ])
                                      }
                                    }}
                                  />
                                  <div className="flex flex-col">
                                    <FormLabel>Undertime Leave</FormLabel>
                                    <span className="text-muted-foreground text-xs">
                                      For personal matters.
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2.5">
                                  <Checkbox
                                    checked={(
                                      form.watch("gatepassType") || []
                                    ).includes("sick_leave")}
                                    onCheckedChange={(checked: boolean) => {
                                      if (checked) {
                                        form.setValue("gatepassType", [
                                          "sick_leave",
                                        ])
                                      } else {
                                        form.setValue("gatepassType", [
                                          "itinerary",
                                        ])
                                      }
                                    }}
                                  />
                                  <div className="flex flex-col">
                                    <FormLabel>Sick Leave</FormLabel>
                                    <span className="text-muted-foreground text-xs">
                                      For medical reasons.
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2.5">
                                  <Checkbox
                                    checked={form.watch("isBusinessTrip")}
                                    onCheckedChange={(checked: boolean) => {
                                      form.setValue("isBusinessTrip", checked)
                                    }}
                                    disabled={isImportantLeave}
                                  />
                                  <div className="flex flex-col">
                                    <FormLabel>Business Trip</FormLabel>
                                    <span className="text-muted-foreground text-xs">
                                      For work-related travel.
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  ) : null}
                  <FormField
                    control={form.control}
                    name="startingBranch"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Starting Branch</FormLabel>
                        <FormControl>
                          <Popover
                            open={openBranchOptions}
                            onOpenChange={setOpenBranchOptions}
                            modal
                          >
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className={`w-full flex items-center justify-between font-normal ${
                                    field.value ? "" : "text-muted-foreground"
                                  }`}
                                >
                                  {field.value
                                    ? branchOptions.find(
                                        (t: IOption) => t.value === field.value
                                      )?.label
                                    : "Select branch"}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="p-0">
                              <Command>
                                <CommandInput placeholder="Search branches..." />
                                <CommandList>
                                  <CommandGroup heading="Branches">
                                    {branchOptions.map((t: IOption) => (
                                      <CommandItem
                                        value={t.label}
                                        key={t.value as string}
                                        onSelect={() => {
                                          const selected = branchOptions.find(
                                            (to: IOption) =>
                                              to.label === t.label
                                          )?.value
                                          field.onChange(
                                            field.value === selected
                                              ? ""
                                              : selected
                                          )
                                          setOpenUserOptions(false)
                                        }}
                                      >
                                        {t.label}
                                        <Check
                                          className={cn(
                                            "ml-auto",
                                            field.value?.includes(t.value)
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                                <CommandEmpty>No branch found.</CommandEmpty>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="expectedDeparture"
                    render={({ field }) => (
                      <FormItem
                        className={cn(isImportantLeave ? "col-span-2" : "")}
                      >
                        <FormLabel>Expected Departure</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={
                              field.value
                                ? new Date(field.value)
                                    .toLocaleString("sv-SE", {
                                      timeZone: "Asia/Manila",
                                    })
                                    .replace(" ", "T")
                                    .substring(0, 16)
                                : ""
                            }
                            onChange={(e) => {
                              const localDate = new Date(
                                new Date(e.target.value).toLocaleString(
                                  "en-US",
                                  {
                                    timeZone: "Asia/Manila",
                                  }
                                )
                              )
                              field.onChange(localDate)
                            }}
                            type="datetime-local"
                            placeholder="Name"
                            disabled={isPending}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {isImportantLeave ? null : (
                    <FormField
                      control={form.control}
                      name="expectedReturn"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Expected Return</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              value={
                                field.value
                                  ? new Date(field.value)
                                      .toLocaleString("sv-SE", {
                                        timeZone: "Asia/Manila",
                                      })
                                      .replace(" ", "T")
                                      .substring(0, 16)
                                  : undefined
                              }
                              onChange={(e) => {
                                const localDate = new Date(
                                  new Date(e.target.value).toLocaleString(
                                    "en-US",
                                    {
                                      timeZone: "Asia/Manila",
                                    }
                                  )
                                )
                                field.onChange(localDate)
                              }}
                              type="datetime-local"
                              placeholder="Name"
                              disabled={isPending}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>
              </TabsContent>
              <TabsContent value="gatepass">
                <div className="grid grid-cols-2 gap-3 mt-2 mb-4 max-h-3/5">
                  <FormField
                    control={form.control}
                    name="hasVehicle"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormControl>
                          <div className="flex items-center gap-2.5">
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={(checked: boolean) => {
                                field.onChange(checked)
                                form.setValue("guestName", "")
                                form.setValue("createdFor", "")
                              }}
                            />
                            <div className="flex flex-col">
                              <FormLabel>Vehicle</FormLabel>
                              <span className="text-muted-foreground text-xs">
                                This user will use a company vehicle.
                              </span>
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="hasItems"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormControl>
                          <div className="flex items-center gap-2.5">
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={(checked: boolean) => {
                                field.onChange(checked)
                                form.setValue("guestName", "")
                                form.setValue("createdFor", "")
                              }}
                            />
                            <div className="flex flex-col">
                              <FormLabel>Items</FormLabel>
                              <span className="text-muted-foreground text-xs">
                                This user will bring important items.
                              </span>
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TabsContent>
            </Tabs>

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
