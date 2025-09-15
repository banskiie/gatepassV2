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
import {
  useCreateUser,
  useFetchApproverOptions,
  useFetchEndorserOptions,
  useFetchUser,
  useUpdateUser,
} from "@/modules/user/hooks"
import { UserSchema } from "@/modules/user/validation"
import { useFetchBranchOptions } from "@/modules/branch/hooks"
import { useFetchDepartmentOptions } from "@/modules/department/hooks"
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
import { Passes, Roles } from "@/lib/enums"
import { Checkbox } from "@/components/ui/checkbox"
import TypeBadge from "@/components/type-badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"

const FormDialog = ({ id, refetch }: { id?: string; refetch?: () => void }) => {
  const [open, setOpen] = useState<boolean>(false)
  const [isPending, startTransition] = useTransition()
  const { data, loading: dataLoading } = useFetchUser(id || undefined)
  // Branch Options
  const { data: branchData, loading: branchLoading } = useFetchBranchOptions()
  const branchOptions = branchData?.fetchBranchOptions || []
  const [openBranchOptions, setOpenBranchOptions] = useState<boolean>(false)
  // Department Options
  const { data: departmentData, loading: departmentLoading } =
    useFetchDepartmentOptions()
  const departmentOptions = departmentData?.fetchDepartmentOptions || []
  const [openDepartmentOptions, setOpenDepartmentOptions] =
    useState<boolean>(false)
  // Roles Options
  const roleOptions = Roles.map((r) => ({
    value: r,
    label: r,
  }))
  const [openRoleOptions, setOpenRoleOptions] = useState<boolean>(false)
  // Approver Types
  const approverTypeOptions = Passes.map((p) => ({
    value: p,
    label: p?.split("_").join(" "),
  }))
  const [openApproverTypeOptions, setOpenApproverTypeOptions] =
    useState<boolean>(false)
  // Endorser Types
  const endorserTypeOptions = Passes.map((p) => ({
    value: p,
    label: p?.split("_").join(" "),
  }))
  const [openEndorserTypeOptions, setOpenEndorserTypeOptions] =
    useState<boolean>(false)
  useState<boolean>(false)
  // Approvers
  const { data: approverData, loading: approverLoading } =
    useFetchApproverOptions()
  const approverOptions = approverData?.fetchApproverOptions || []
  const [openApproverOptions, setOpenApproverOptions] = useState<boolean>(false)
  // Endorsers
  const { data: endorserData, loading: endorserLoading } =
    useFetchEndorserOptions()
  const endorserOptions = endorserData?.fetchEndorserOptions || []
  const [openEndorserOptions, setOpenEndorserOptions] = useState<boolean>(false)
  // Mutations
  const [create] = useCreateUser()
  const [update] = useUpdateUser()
  // Main Loading
  const loading =
    dataLoading ||
    branchLoading ||
    departmentLoading ||
    approverLoading ||
    endorserLoading

  const form = useForm<z.infer<typeof UserSchema>>({
    resolver: zodResolver(UserSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      username: "",
      contactNumber: "",
      branch: "",
      department: "",
      email: "",
      role: "user",
      canCreateForGuest: false,
      sendEmailNotifs: false,
      approverType: [],
      endorserType: [],
      endorsers: [],
      approvers: [],
    },
  })

  useEffect(() => {
    if (data) {
      const user = data?.fetchUser
      form.reset({
        ...user,
        branch: user?.branch?._id || "",
        department: user?.department?._id || "",
        email: user?.email || "",
        contactNumber: user?.contactNumber || "",
        approvers: user?.approvers.map((a: any) => a._id) || [],
        endorsers: user?.endorsers.map((a: any) => a._id) || [],
      })
    }
  }, [data, form])

  const onSubmit = (payload: z.infer<typeof UserSchema>) =>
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
            Add User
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
          <DialogTitle>User Form</DialogTitle>
          <DialogDescription>
            Fields marked with a are required.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Tabs defaultValue="info">
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger value="info">Info</TabsTrigger>
                <TabsTrigger value="approvers">Approvers</TabsTrigger>
              </TabsList>
              <TabsContent value="info">
                <div className="grid grid-cols-2 content-start gap-3 mb-5 h-[60vh] overflow-y-auto">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="First Name"
                            disabled={isPending}
                          />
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
                          <Input
                            {...field}
                            placeholder="Last Name"
                            disabled={isPending}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="canCreateForGuest"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormControl>
                          <div className="flex items-center gap-2.5 px-2.5 py-3 border rounded-lg">
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                            <div className="flex flex-col">
                              <FormLabel>Can Create For Guest?</FormLabel>
                              <span className="text-muted-foreground text-xs">
                                Allows this user to create passes for guests.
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
                    name="username"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Username</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Username"
                            disabled={isPending}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="contactNumber"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Contact No.</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Contact Number"
                            disabled={isPending}
                            maxLength={10}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="Email"
                            disabled={isPending}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="branch"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Branch</FormLabel>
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
                    name="department"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Department</FormLabel>
                        <FormControl>
                          <Popover
                            open={openDepartmentOptions}
                            onOpenChange={setOpenDepartmentOptions}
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
                                    ? departmentOptions.find(
                                        (t: IOption) => t.value === field.value
                                      )?.label
                                    : "Select department"}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="p-0">
                              <Command>
                                <CommandInput placeholder="Search departments..." />
                                <CommandList>
                                  <CommandGroup heading="Departments">
                                    {departmentOptions.map((t: IOption) => (
                                      <CommandItem
                                        value={t.label}
                                        key={t.value as string}
                                        onSelect={() => {
                                          const selected =
                                            departmentOptions.find(
                                              (to: IOption) =>
                                                to.label === t.label
                                            )?.value
                                          field.onChange(
                                            field.value === selected
                                              ? ""
                                              : selected
                                          )
                                          setOpenDepartmentOptions(false)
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
                    name="role"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Role</FormLabel>
                        <FormControl>
                          <Popover
                            open={openRoleOptions}
                            onOpenChange={setOpenRoleOptions}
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
                                    ? roleOptions.find(
                                        (t: IOption) => t.value === field.value
                                      )?.label
                                    : "Select role"}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="p-0">
                              <Command>
                                <CommandInput placeholder="Search roles..." />
                                <CommandList>
                                  <CommandGroup heading="Roles">
                                    {roleOptions.map((t: IOption) => (
                                      <CommandItem
                                        value={t.label}
                                        key={t.value as string}
                                        onSelect={() => {
                                          const selected = roleOptions.find(
                                            (to: IOption) =>
                                              to.label === t.label
                                          )?.value
                                          field.onChange(
                                            field.value === selected
                                              ? ""
                                              : selected
                                          )
                                          setOpenRoleOptions(false)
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
                                <CommandEmpty>No role found.</CommandEmpty>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TabsContent>
              <TabsContent value="approvers">
                <div className="grid grid-cols-2 content-start gap-3 mb-5 h-[60vh] overflow-y-auto">
                  <FormField
                    control={form.control}
                    name="approverType"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Approver Type(s)</FormLabel>
                        <FormControl>
                          <Popover
                            modal
                            open={openApproverTypeOptions}
                            onOpenChange={setOpenApproverTypeOptions}
                          >
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className="w-full flex items-center justify-between text-muted-foreground font-normal"
                                >
                                  {(field.value?.length || 0) > 0 ? (
                                    <div className="flex gap-0.5">
                                      {field.value.map((v) => (
                                        <TypeBadge type={v} key={v} />
                                      ))}
                                    </div>
                                  ) : (
                                    "Select approver type(s)"
                                  )}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="p-0">
                              <Command>
                                <CommandInput placeholder="Search approver type..." />
                                <CommandList>
                                  <CommandGroup heading="Approver Types">
                                    <CommandItem
                                      value="all"
                                      className="flex justify-between"
                                      onSelect={() => {
                                        const currAppTypes = field.value || []
                                        const allAppTypeValues =
                                          approverTypeOptions.map(
                                            (b: IOption) => b.value
                                          )

                                        if (
                                          currAppTypes.length ===
                                          allAppTypeValues.length
                                        ) {
                                          field.onChange([])
                                        } else {
                                          field.onChange([...allAppTypeValues])
                                        }
                                      }}
                                    >
                                      {field.value?.length ===
                                      approverTypeOptions.length
                                        ? "Unselect All"
                                        : "Select All"}
                                      <Check
                                        className={cn(
                                          "ml-auto",
                                          field.value?.length ===
                                            approverTypeOptions.length
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                    </CommandItem>
                                    {approverTypeOptions.map((a: IOption) => (
                                      <CommandItem
                                        value={a.label}
                                        key={a.value}
                                        className="capitalize"
                                        onSelect={() => {
                                          const currAppTypes =
                                            form.watch("approverType") || []
                                          form.setValue(
                                            "approverType",
                                            currAppTypes.includes(a.value)
                                              ? currAppTypes.filter(
                                                  (value) => value !== a.value
                                                )
                                              : [
                                                  ...new Set([
                                                    ...currAppTypes,
                                                    a.value,
                                                  ]),
                                                ]
                                          )
                                        }}
                                      >
                                        {a.label}
                                        <Check
                                          className={cn(
                                            "ml-auto",
                                            field.value?.includes(a.value)
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                                <CommandEmpty>
                                  No approver type found.
                                </CommandEmpty>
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
                    name="endorserType"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Endorser Type(s)</FormLabel>
                        <FormControl>
                          <Popover
                            modal
                            open={openEndorserTypeOptions}
                            onOpenChange={setOpenEndorserTypeOptions}
                          >
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className="w-full flex items-center justify-between text-muted-foreground font-normal"
                                >
                                  {(field.value?.length || 0) > 0 ? (
                                    <div className="flex gap-0.5">
                                      {field.value.map((v) => (
                                        <TypeBadge type={v} key={v} />
                                      ))}
                                    </div>
                                  ) : (
                                    "Select endorser type(s)"
                                  )}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="p-0">
                              <Command>
                                <CommandInput placeholder="Search endorser type..." />
                                <CommandList>
                                  <CommandGroup heading="Endorser Types">
                                    <CommandItem
                                      value="all"
                                      className="flex justify-between"
                                      onSelect={() => {
                                        const currEndTypes = field.value || []
                                        const allEndTypeValues =
                                          endorserTypeOptions.map(
                                            (b: IOption) => b.value
                                          )

                                        if (
                                          currEndTypes.length ===
                                          allEndTypeValues.length
                                        ) {
                                          field.onChange([])
                                        } else {
                                          field.onChange([...allEndTypeValues])
                                        }
                                      }}
                                    >
                                      {field.value?.length ===
                                      endorserTypeOptions.length
                                        ? "Unselect All"
                                        : "Select All"}
                                      <Check
                                        className={cn(
                                          "ml-auto",
                                          field.value?.length ===
                                            endorserTypeOptions.length
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                    </CommandItem>
                                    {endorserTypeOptions.map((e: IOption) => (
                                      <CommandItem
                                        value={e.label}
                                        key={e.value}
                                        className="capitalize"
                                        onSelect={() => {
                                          const currEndTypes =
                                            form.watch("endorserType") || []
                                          form.setValue(
                                            "endorserType",
                                            currEndTypes.includes(e.value)
                                              ? currEndTypes.filter(
                                                  (value) => value !== e.value
                                                )
                                              : [
                                                  ...new Set([
                                                    ...currEndTypes,
                                                    e.value,
                                                  ]),
                                                ]
                                          )
                                        }}
                                      >
                                        {e.label}
                                        <Check
                                          className={cn(
                                            "ml-auto",
                                            field.value?.includes(e.value)
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                                <CommandEmpty>
                                  No endorser type found.
                                </CommandEmpty>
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
                    name="approvers"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Approvers</FormLabel>
                        <FormControl>
                          <Popover
                            modal
                            open={openApproverOptions}
                            onOpenChange={setOpenApproverOptions}
                          >
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className="w-full flex items-center justify-between text-muted-foreground font-normal"
                                >
                                  {(field.value?.length || 0) > 0
                                    ? `${field.value.length} approver(s) selected`
                                    : "Select approver(s)"}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="p-0">
                              <Command>
                                <CommandInput placeholder="Search approvers..." />
                                <CommandList>
                                  <CommandGroup heading="Approvers">
                                    <CommandItem
                                      value="all"
                                      className="flex justify-between"
                                      onSelect={() => {
                                        const currentApprovers =
                                          field.value || []
                                        const allApprovers =
                                          approverOptions.map(
                                            (b: IOption) => b.value
                                          )

                                        if (
                                          currentApprovers.length ===
                                          allApprovers.length
                                        ) {
                                          field.onChange([])
                                        } else {
                                          field.onChange([...allApprovers])
                                        }
                                      }}
                                    >
                                      {field.value?.length ===
                                      approverOptions.length
                                        ? "Unselect All"
                                        : "Select All"}
                                      <Check
                                        className={cn(
                                          "ml-auto",
                                          field.value?.length ===
                                            approverOptions.length
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                    </CommandItem>
                                    {approverOptions.map((a: IOption) => (
                                      <CommandItem
                                        value={a.label}
                                        key={a.value}
                                        className="capitalize"
                                        onSelect={() => {
                                          const currentApprovers =
                                            form.watch("approvers") || []
                                          form.setValue(
                                            "approvers",
                                            currentApprovers.includes(a.value)
                                              ? currentApprovers.filter(
                                                  (value) => value !== a.value
                                                )
                                              : [
                                                  ...new Set([
                                                    ...currentApprovers,
                                                    a.value,
                                                  ]),
                                                ]
                                          )
                                        }}
                                      >
                                        {a.label}
                                        <Check
                                          className={cn(
                                            "ml-auto",
                                            field.value?.includes(a.value)
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                                <CommandEmpty>No approver found.</CommandEmpty>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </FormControl>
                        <FormMessage />
                        <div className="flex flex-wrap gap-1">
                          {field.value.map((val: string, idx: number) => (
                            <Badge
                              onClick={() =>
                                form.setValue(
                                  "approvers",
                                  field.value.filter((v) => v !== val)
                                )
                              }
                              className="cursor-pointer hover:bg-primary/80"
                              key={idx}
                            >
                              {
                                approverOptions.find(
                                  (o: IOption) => o.value === val
                                )?.label
                              }
                            </Badge>
                          ))}
                        </div>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="endorsers"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>Endorsers</FormLabel>
                        <FormControl>
                          <Popover
                            modal
                            open={openEndorserOptions}
                            onOpenChange={setOpenEndorserOptions}
                          >
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  role="combobox"
                                  className="w-full flex items-center justify-between text-muted-foreground font-normal"
                                >
                                  {(field.value?.length || 0) > 0
                                    ? `${field.value.length} endorser(s) selected`
                                    : "Select endorser(s)"}
                                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="p-0">
                              <Command>
                                <CommandInput placeholder="Search endorsers..." />
                                <CommandList>
                                  <CommandGroup heading="Endorsers">
                                    <CommandItem
                                      value="all"
                                      className="flex justify-between"
                                      onSelect={() => {
                                        const currentEndorsers =
                                          field.value || []
                                        const allEndorsers =
                                          endorserOptions.map(
                                            (b: IOption) => b.value
                                          )

                                        if (
                                          currentEndorsers.length ===
                                          allEndorsers.length
                                        ) {
                                          field.onChange([])
                                        } else {
                                          field.onChange([...allEndorsers])
                                        }
                                      }}
                                    >
                                      {field.value?.length ===
                                      endorserOptions.length
                                        ? "Unselect All"
                                        : "Select All"}
                                      <Check
                                        className={cn(
                                          "ml-auto",
                                          field.value?.length ===
                                            endorserOptions.length
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                    </CommandItem>
                                    {endorserOptions.map((e: IOption) => (
                                      <CommandItem
                                        value={e.label}
                                        key={e.value}
                                        className="capitalize"
                                        onSelect={() => {
                                          const currentEndorsers =
                                            form.watch("endorsers") || []
                                          form.setValue(
                                            "endorsers",
                                            currentEndorsers.includes(e.value)
                                              ? currentEndorsers.filter(
                                                  (value) => value !== e.value
                                                )
                                              : [
                                                  ...new Set([
                                                    ...currentEndorsers,
                                                    e.value,
                                                  ]),
                                                ]
                                          )
                                        }}
                                      >
                                        {e.label}
                                        <Check
                                          className={cn(
                                            "ml-auto",
                                            field.value?.includes(e.value)
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </CommandList>
                                <CommandEmpty>No endorser found.</CommandEmpty>
                              </Command>
                            </PopoverContent>
                          </Popover>
                        </FormControl>
                        <FormMessage />
                        <div className="flex flex-wrap gap-1">
                          {field.value.map((val: string, idx: number) => (
                            <Badge
                              onClick={() =>
                                form.setValue(
                                  "endorsers",
                                  field.value.filter((v) => v !== val)
                                )
                              }
                              className="cursor-pointer hover:bg-primary/80"
                              key={idx}
                            >
                              {
                                endorserOptions.find(
                                  (o: IOption) => o.value === val
                                )?.label
                              }
                            </Badge>
                          ))}
                        </div>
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
