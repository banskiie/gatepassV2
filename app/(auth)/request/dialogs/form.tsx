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
import {
  Check,
  ChevronsUpDown,
  Loader2,
  PlusCircle,
  Trash2,
} from "lucide-react"
import { useTransition, useEffect, useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"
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
import { addDays, addHours } from "date-fns"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useFetchVehicleOptions } from "@/modules/vehicle/hooks"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const FormWarning = ({
  onSubmit,
  onCancel,
  loading = false,
}: {
  onSubmit: () => void
  onCancel: () => void
  loading?: boolean
}) => {
  const [open, setOpen] = useState<boolean>(false)
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button disabled={loading} type="button">
          {loading ? <Loader2 className="animate-spin" /> : "Submit"}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            <span className="block">
              Do you have a <span className="font-semibold">vehicle</span> or{" "}
              <span className="font-semibold">items</span> to be carried?
            </span>
            <span className="block text-destructive">
              (Naa pa bay <span className="font-semibold">sakyanan</span> og{" "}
              <span className="font-semibold">mga butang</span> nga dad-on?)
            </span>
            <span className="block mt-4">
              Click{" "}
              <span className="font-semibold underline text-black">
                Continue
              </span>{" "}
              to submit your gatepass.
            </span>
            <span className="block">
              Click{" "}
              <span className="font-semibold underline text-black">Cancel</span>{" "}
              to add vehicle or items.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            type="button"
            onClick={() => {
              onCancel()
              setOpen(false)
            }}
            disabled={loading}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className="w-24"
            disabled={loading}
            onClick={onSubmit}
          >
            {loading ? <Loader2 className="animate-spin" /> : "Continue"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

const FormDialog = ({ id, refetch }: { id?: string; refetch?: () => void }) => {
  const { data: session, status }: any = useSession()
  const [open, setOpen] = useState<boolean>(false)
  const [isPending, startTransition] = useTransition()
  const { data, loading: requestLoading } = useFetchRequest(
    open ? id : undefined
  )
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
            u.value === user?._id.toString()
        )) || []
  const [openUserOptions, setOpenUserOptions] = useState<boolean>(false)
  // Branches
  const { data: branchData } = useFetchBranchOptions()
  const branchOptions = branchData?.fetchBranchOptions || []
  const [openBranchOptions, setOpenBranchOptions] = useState<boolean>(false)
  // Branches
  const { data: vehicleData } = useFetchVehicleOptions()
  const vehicleOptions = vehicleData?.fetchVehicleOptions || []
  const [openVehicleOptions, setOpenVehicleOptions] = useState<boolean>(false)
  // Loading
  const loading = status === "loading" || requestLoading || userLoading
  // Tabs
  const [activeTab, setActiveTab] = useState<string>("info")

  const form = useForm<z.infer<typeof RequestSchema>>({
    resolver: zodResolver(RequestSchema),
    defaultValues: {
      createdFor: user?._id.toString() || "",
      isGuest: false,
      isBusinessTrip: false,
      guestName: "",
      gatepassType: ["itinerary"],
      startingBranch: user?.branch?._id.toString() || "",
      // expectedDeparture: new Date(),
      // expectedReturn: addHours(new Date(), 8),
      expectedDeparture: undefined,
      expectedReturn: undefined,
      hasItems: false,
      hasVehicle: false,
      vehicle: null,
      purposes: [{ destination: "", reason: "" }],
      items: [],
    },
  })

  const {
    fields: purposes,
    append: addPurpose,
    remove: removePurpose,
  } = useFieldArray<any>({
    control: form.control,
    name: "purposes",
  })

  const {
    fields: items,
    append: addItem,
    remove: removeItem,
  } = useFieldArray<any>({
    control: form.control,
    name: "items",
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
        hasVehicle: !!(
          request.gatepassType.includes("vehicle") && request.vehicle
        ),
        hasItems: !!(request.items && request.items.length),
        vehicle: request.vehicle?._id || null,
        items: request?.items || [],
        guestName: request.guestName || "",
      })
    }
  }, [data, form])

  const onSubmit = (payload: z.infer<typeof RequestSchema>) =>
    startTransition(async () => {
      try {
        const { hasVehicle, hasItems, ...modifiedPayload } = payload
        const res = id
          ? await update({
              variables: { input: { _id: id, ...modifiedPayload } },
            })
          : await create({ variables: { input: modifiedPayload } })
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
      ...form.formState.defaultValues,
      // expectedDeparture: new Date(),
      // expectedReturn: new Date(addHours(new Date(), 4)),
      expectedDeparture: undefined,
      expectedReturn: undefined,
      gatepassType: ["itinerary"],
      createdFor: user?._id.toString() || "",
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
        className="w-full md:min-w-[640px]"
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
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="info">Info</TabsTrigger>
                <TabsTrigger value="gatepass" disabled={isImportantLeave}>
                  Gate Pass
                </TabsTrigger>
              </TabsList>
              <TabsContent value="info">
                <div className="grid grid-cols-2 gap-3 mt-2 mb-4 h-[60vh] overflow-y-auto place-content-start">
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

                  <FormField
                    control={form.control}
                    name="isGuest"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormControl>
                          <div className="grid grid-cols-2 py-2 gap-3">
                            {canCreateGuest ? (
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
                            ) : null}
                            <div className="flex items-center gap-2.5">
                              <Checkbox
                                checked={(
                                  form.watch("gatepassType") || []
                                ).includes("emergency")}
                                onCheckedChange={(checked: boolean) => {
                                  if (checked) {
                                    form.setValue("gatepassType", ["emergency"])
                                  } else {
                                    form.setValue("gatepassType", ["itinerary"])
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
                                  const carryOverValues = {
                                    createdFor: form.getValues("createdFor"),
                                    isGuest: form.getValues("isGuest"),
                                    guestName: form.getValues("guestName"),
                                    startingBranch:
                                      form.getValues("startingBranch"),
                                    expectedDeparture:
                                      form.getValues("expectedDeparture"),
                                    purposes: [form.getValues("purposes")[0]],
                                  }
                                  // Carry over values when switching to sick leave
                                  if (checked) {
                                    form.reset({
                                      ...form.formState.defaultValues,
                                      ...carryOverValues,
                                      gatepassType: ["sick_leave"],
                                    })
                                  } else {
                                    form.setValue("gatepassType", ["itinerary"])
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
                                          setOpenBranchOptions(false)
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
                        className={cn(
                          isImportantLeave ? "col-span-2" : "",
                          "flex flex-col justify-start"
                        )}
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
                              if (
                                form.watch("expectedDeparture") >
                                  form.watch("expectedReturn") ||
                                !form.watch("expectedReturn")
                              ) {
                                form.setValue(
                                  "expectedReturn",
                                  addHours(localDate, 6)
                                )
                              }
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
                        <FormItem className="flex flex-col justify-start">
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
                                const expectedDeparture =
                                  form.watch("expectedDeparture")
                                if (
                                  expectedDeparture &&
                                  localDate < new Date(expectedDeparture)
                                ) {
                                  form.setError("expectedReturn", {
                                    message:
                                      "Return cannot be earlier than departure.",
                                  })
                                  return
                                } else {
                                  form.clearErrors("expectedReturn")
                                }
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
                  <Separator className="col-span-2" />
                  {purposes.map((field, index) => (
                    <div
                      key={field.id}
                      className="col-span-2 flex flex-col gap-3 my-0.5"
                    >
                      <FormField
                        control={form.control}
                        name={`purposes.${index}.destination`}
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Destination</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Destination"
                                value={field.value || ""}
                                disabled={isPending}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`purposes.${index}.reason`}
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Reason</FormLabel>
                            <FormControl>
                              <div className="flex">
                                <Input
                                  {...field}
                                  placeholder="Reason"
                                  value={field.value || ""}
                                  disabled={isPending}
                                  aria-invalid={
                                    !!form.formState.errors?.purposes?.[index]
                                      ?.reason
                                  }
                                  className="rounded-r-none"
                                />
                                <Button
                                  size="icon"
                                  type="button"
                                  variant="outline"
                                  onClick={() => {
                                    if (purposes.length > 1)
                                      removePurpose(index)
                                    else
                                      form.setValue("purposes", [
                                        { destination: "", reason: "" },
                                      ])
                                  }}
                                  className="rounded-l-none border-l-0 text-destructive hover:bg-destructive hover:text-white"
                                >
                                  <Trash2 />
                                </Button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  ))}
                  {isImportantLeave ? null : (
                    <Button
                      className="col-span-2"
                      type="button"
                      onClick={addPurpose}
                    >
                      Add Purpose
                    </Button>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="gatepass">
                <div className="grid grid-cols-2 gap-3 mt-2 mb-4 h-[60vh] overflow-y-auto content-start">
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
                                if (checked) {
                                  form.setValue("gatepassType", [
                                    ...form.watch("gatepassType"),
                                    "vehicle",
                                  ])
                                } else {
                                  form.setValue(
                                    "gatepassType",
                                    form
                                      .watch("gatepassType")
                                      .filter((t: string) => t !== "vehicle")
                                  )
                                }
                                form.setValue("vehicle", null)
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
                                form.setValue(
                                  "items",
                                  checked
                                    ? [
                                        {
                                          name: "",
                                          quantity: 1,
                                          uom: "",
                                          return: false,
                                        },
                                      ]
                                    : []
                                )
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
                  {form.watch("hasVehicle") ? (
                    <>
                      <Separator className="col-span-2" />
                      <FormField
                        control={form.control}
                        name="vehicle"
                        render={({ field }) => (
                          <FormItem className="col-span-2">
                            <FormLabel>Vehicle</FormLabel>
                            <FormControl>
                              <Popover
                                open={openVehicleOptions}
                                onOpenChange={setOpenVehicleOptions}
                                modal
                              >
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant="outline"
                                      role="combobox"
                                      className={`w-full flex items-center justify-between font-normal ${
                                        field.value
                                          ? ""
                                          : "text-muted-foreground"
                                      }`}
                                    >
                                      {field.value
                                        ? vehicleOptions.find(
                                            (t: IOption) =>
                                              t.value === field.value
                                          )?.label
                                        : "Select vehicle"}
                                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="p-0">
                                  <Command>
                                    <CommandInput placeholder="Search vehicles..." />
                                    <CommandList>
                                      <CommandGroup heading="Vehicles">
                                        {vehicleOptions.map((t: IOption) => (
                                          <CommandItem
                                            value={t.label}
                                            key={t.value as string}
                                            onSelect={() => {
                                              const selected =
                                                vehicleOptions.find(
                                                  (to: IOption) =>
                                                    to.label === t.label
                                                )?.value
                                              field.onChange(
                                                field.value === selected
                                                  ? ""
                                                  : selected
                                              )
                                              setOpenVehicleOptions(false)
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
                                    <CommandEmpty>
                                      No vehicle found.
                                    </CommandEmpty>
                                  </Command>
                                </PopoverContent>
                              </Popover>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  ) : null}
                  {form.watch("hasItems") ? (
                    <>
                      <Separator className="col-span-2" />
                      {items.map((field, index) => (
                        <div
                          key={field.id}
                          className="col-span-2 grid grid-cols-4 items-start content-start gap-3 my-0.5"
                        >
                          <FormField
                            control={form.control}
                            name={`items.${index}.name`}
                            render={({ field }) => (
                              <FormItem className="col-span-4">
                                <FormLabel>Item Name</FormLabel>
                                <FormControl>
                                  <div className="flex">
                                    <Input
                                      {...field}
                                      placeholder="Item Name"
                                      value={field.value || ""}
                                      disabled={isPending}
                                      className="rounded-r-none"
                                      aria-invalid={
                                        !!form.formState.errors?.items?.[index]
                                          ?.name
                                      }
                                    />
                                    <Button
                                      size="icon"
                                      type="button"
                                      variant="outline"
                                      onClick={() => {
                                        if (items.length > 1) removeItem(index)
                                        else
                                          form.setValue("items", [
                                            {
                                              name: "",
                                              quantity: 1,
                                              uom: "",
                                              return: false,
                                            },
                                          ])
                                      }}
                                      className="rounded-l-none border-l-0 hover:bg-destructive hover:text-white"
                                    >
                                      <Trash2 />
                                    </Button>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`items.${index}.quantity`}
                            render={({ field }) => (
                              <FormItem className="col-span-1">
                                <FormLabel>Qty.</FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    placeholder="Qty."
                                    value={+field.value! || 1}
                                    onChange={(e) =>
                                      field.onChange(parseInt(e.target.value))
                                    }
                                    disabled={isPending}
                                    type="number"
                                    min={1}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`items.${index}.uom`}
                            render={({ field }) => (
                              <FormItem className="col-span-1">
                                <FormLabel>Unit</FormLabel>
                                <FormControl>
                                  <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                  >
                                    <SelectTrigger
                                      aria-invalid={
                                        !!form.formState.errors?.items?.[index]
                                          ?.uom
                                      }
                                      disabled={isPending}
                                      className="w-full"
                                    >
                                      <SelectValue placeholder="Unit" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectGroup>
                                        <SelectLabel>
                                          Unit of Measure
                                        </SelectLabel>
                                        <SelectItem value="pc(s)">
                                          piece
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="unit(s)">
                                          unit
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="ton(s)">
                                          ton
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="gallon(s)">
                                          gallon
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="liter(s)">
                                          liter
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="kilo(s)">
                                          kilo
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="pack(s)">
                                          pack
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="box(es)">
                                          box
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "es"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="pair(s)">
                                          pair
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="set(s)">
                                          set
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="meter(s)">
                                          meter
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                        <SelectItem value="sack(s)">
                                          sack
                                          {(form.watch(
                                            `items.${index}.quantity`
                                          ) || 0) > 1
                                            ? "s"
                                            : ""}
                                        </SelectItem>
                                      </SelectGroup>
                                    </SelectContent>
                                  </Select>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`items.${index}.return`}
                            render={({ field }) => (
                              <FormItem className="col-span-2 h-full">
                                <FormControl>
                                  <div className="flex items-center gap-2.5">
                                    <Checkbox
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                    <div className="flex flex-col">
                                      <FormLabel>
                                        Item to be Returned?
                                      </FormLabel>
                                      <span className="text-muted-foreground text-xs">
                                        Check if the item is to be returned.
                                      </span>
                                    </div>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      ))}
                      <Button
                        className="col-span-2"
                        type="button"
                        onClick={() =>
                          addItem({
                            name: "",
                            quantity: 1,
                            uom: "",
                            return: false,
                          })
                        }
                      >
                        Add Item
                      </Button>
                    </>
                  ) : null}
                </div>
              </TabsContent>
            </Tabs>
            <DialogFooter className="flex flex-col md:flex-row">
              <DialogClose asChild>
                <Button
                  variant="outline"
                  onClick={onClose}
                  disabled={isPending}
                >
                  Close
                </Button>
              </DialogClose>
              <FormWarning
                loading={isPending}
                onCancel={() => setActiveTab("gatepass")}
                onSubmit={() => form.handleSubmit(onSubmit)()}
              />
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default FormDialog
