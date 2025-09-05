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
  useCreateVehicle,
  useFetchVehicle,
  useUpdateVehicle,
} from "@/modules/vehicle/hooks"
import { VehicleSchema } from "@/modules/vehicle/validation"
import { useFetchBranchOptions } from "@/modules/branch/hooks"
import { useFetchDepartmentOptions } from "@/modules/department/hooks"
import { useFetchVehicleApproverOptions } from "@/modules/user/hooks"
import { Textarea } from "@/components/ui/textarea"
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
import { Badge } from "@/components/ui/badge"

const FormDialog = ({ id, refetch }: { id?: string; refetch?: () => void }) => {
  const [open, setOpen] = useState<boolean>(false)
  const [isPending, startTransition] = useTransition()
  const { data, loading: dataLoading } = useFetchVehicle(id || undefined)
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
  // Approvers
  const { data: approverData, loading: approverLoading } =
    useFetchVehicleApproverOptions()
  const approverOptions = approverData?.fetchVehicleApproverOptions || []
  const [openApproverOptions, setOpenApproverOptions] = useState<boolean>(false)
  // Mutations
  const [create] = useCreateVehicle()
  const [update] = useUpdateVehicle()
  // Main Loading
  const loading =
    dataLoading || branchLoading || departmentLoading || approverLoading

  const form = useForm<z.infer<typeof VehicleSchema>>({
    resolver: zodResolver(VehicleSchema),
    defaultValues: {
      name: "",
      plateNumber: "",
      description: "",
      department: "",
      branch: "",
      approvers: [],
      isAvailable: true,
    },
  })

  useEffect(() => {
    if (data) {
      const vehicle = data?.fetchVehicle
      form.reset({
        ...vehicle,
        branch: vehicle?.branch?._id || "",
        department: vehicle?.department?._id || "",
        approvers: vehicle?.approvers.map((a: any) => a._id) || [],
      })
    }
  }, [data, form])

  const onSubmit = (payload: z.infer<typeof VehicleSchema>) =>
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
            Add Vehicle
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
          <DialogTitle>Vehicle Form</DialogTitle>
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
                name="plateNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Plate Number</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Plate Number"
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
                                        (to: IOption) => to.label === t.label
                                      )?.value
                                      field.onChange(
                                        field.value === selected ? "" : selected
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
                                      const selected = departmentOptions.find(
                                        (to: IOption) => to.label === t.label
                                      )?.value
                                      field.onChange(
                                        field.value === selected ? "" : selected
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
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Description"
                        className="resize-none h-20"
                        disabled={isPending}
                      />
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
                                    const currentApprovers = field.value || []
                                    const allApprovers = approverOptions.map(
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
                            <CommandEmpty>No approver type found.</CommandEmpty>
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
