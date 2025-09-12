"use client"
import {
  Archive,
  Car,
  Clock,
  Dot,
  Home,
  IdCard,
  MailCheck,
  MailIcon,
  MailWarning,
  Sheet,
  User,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { useSession } from "next-auth/react"
import Image from "next/image"
import ClockComponent from "./clock"
import { Avatar, AvatarFallback } from "./ui/avatar"
import { IUser } from "@/modules/user/interfaces"
import { useFetchPendingCountByUser } from "@/modules/request/hooks"
import { Badge } from "./ui/badge"
import { Fragment, useEffect } from "react"
import { useSSE } from "@/components/layouts/sse"

// Menu items.
const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
    allowedRoles: ["admin", "hr"],
  },
  {
    title: "Requests",
    url: "/request",
    icon: MailIcon,
    allowedRoles: ["*"],
  },
  {
    title: "Users",
    url: "/user",
    icon: User,
    allowedRoles: ["admin", "hr"],
  },
  {
    title: "Vehicles",
    url: "/vehicle",
    icon: Car,
    allowedRoles: ["admin", "hr"],
  },
  {
    title: "Branches",
    url: "/branch",
    icon: Home,
    allowedRoles: ["admin", "hr"],
  },
  {
    title: "Departments",
    url: "/department",
    icon: Sheet,
    allowedRoles: ["admin", "hr"],
  },

  {
    title: "Approvals",
    url: "/approval",
    icon: MailCheck,
    allowedRoles: ["user"],
  },
  {
    title: "Endorsements",
    url: "/endorsement",
    icon: MailWarning,
    allowedRoles: ["user"],
  },
  {
    title: "History",
    url: "/history",
    icon: Archive,
    allowedRoles: ["user", "monitoring"],
  },
  {
    title: "Log",
    url: "/logs",
    icon: Clock,
    allowedRoles: ["admin"],
  },
]

function ProfileCard() {
  const session: any = useSession()

  return (
    <div className="flex items-center gap-2 p-2 border-t border-muted">
      <Avatar>
        <AvatarFallback className="text-white bg-primary/60">
          {session?.data?.user?.firstName[0]}
          {session?.data?.user?.lastName[0]}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col -space-y-1">
        <span className="font-semibold">
          {session?.data?.user?.firstName} {session?.data?.user?.lastName}
        </span>
        <span className="text-sm text-muted-foreground capitalize">
          {session?.data?.user?.role}
        </span>
      </div>
    </div>
  )
}

export function AppSidebar() {
  const session: any = useSession()
  const { eventData, clearEventData } = useSSE()
  const { refetch, data } = useFetchPendingCountByUser(session?.data?.user?._id)
  const count = data?.fetchPendingCountByUser

  useEffect(() => {
    if (eventData) {
      const { type, payload } = eventData
      if (type === "REQUEST_UPDATE" && payload.refetch) refetch()
      clearEventData()
    }
  }, [clearEventData, eventData, refetch])

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center flex-col">
          <Image src="/img/logo.png" alt="Logo" width={280} height={140} />
          <div className="flex items-center gap-2 ">
            <IdCard />
            <span className="font-bold uppercase block text-xl drop-shadow">
              Gate Pass System
            </span>
          </div>
          <div className="w-full mt-2">
            <ClockComponent
              className="w-full bg-primary text-white text-center rounded-tr rounded-tl text-sm pt-0.5 block"
              timeFormat="EEEE, MMMM dd, yyyy"
            />
            <ClockComponent
              className="w-full text-4xl border border-primary text-center rounded-br rounded-bl font-bold block"
              timeFormat="hh:mm a"
            />
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const user = session?.data?.user as IUser
                const isAllowed =
                  item.allowedRoles.includes(session?.data?.user?.role) ||
                  item.allowedRoles.includes("*")
                const showApprovals =
                  user?.approverType.includes("vehicle") ||
                  user?.approverType.includes("emergency") ||
                  user?.approverType.includes("sick_leave") ||
                  user?.approverSubordinates?.length ||
                  user?.approverVehicles?.length
                const showEndorsements = user?.endorserSubordinates?.length
                if (!isAllowed) return null
                if (item.title === "Approvals" && !showApprovals) return null
                if (item.title === "Endorsements" && !showEndorsements)
                  return null
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <Link href={item.url}>
                        <Fragment>
                          <item.icon />
                          <span>
                            {item?.title == "Requests" && user?.role == "user"
                              ? "My Requests"
                              : item?.title}
                          </span>
                        </Fragment>
                        {item?.title == "Approvals" && count?.approvals ? (
                          <Badge className="scale-80 bg-green-800 py-1">
                            {count?.approvals}
                          </Badge>
                        ) : null}
                        {item?.title == "Endorsements" &&
                        count?.endorsements ? (
                          <Badge className="scale-80 bg-cyan-600 py-1">
                            {count?.endorsements}
                          </Badge>
                        ) : null}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <ProfileCard />
      </SidebarFooter>
    </Sidebar>
  )
}
