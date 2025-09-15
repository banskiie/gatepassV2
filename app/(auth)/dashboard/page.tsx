"use client"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useFetchActiveRequestsWithVehicles } from "@/modules/request/hooks"
import { IRequest } from "@/modules/request/interfaces"
import { IUser } from "@/modules/user/interfaces"
import { useSession } from "next-auth/react"
import React from "react"

export default function Page() {
  const { data } = useFetchActiveRequestsWithVehicles()
  const { data: session } = useSession()
  const user = session?.user as IUser
  const requests = data?.fetchActiveRequestsWithVehicles || []
  const approvedRequests = requests.filter(
    (r: IRequest) => r.requestStatus === "approved"
  )
  const departedRequests = requests.filter(
    (r: IRequest) => r.requestStatus === "departed"
  )

  return (
    <div className="w-full h-full grid grid-cols-2 p-2 gap-2 content-start">
      <div className="col-span-2 flex flex-col border py-3 px-5 rounded-lg ">
        <span className="text-2xl font-medium">
          Good day, {user?.firstName}!
        </span>
        <span className="text-sm">How are you today?</span>
      </div>
      {requests.length ? (
        <div className="flex flex-col border py-3 px-5 rounded-lg ">
          <div className="flex flex-col">
            <span className="text-lg font-medium">
              Departed and Approved Vehicle Gate Passes
            </span>
            <span className="text-sm">
              {approvedRequests.length
                ? `${approvedRequests.length} approved `
                : null}
              {departedRequests.length
                ? `${approvedRequests.length ? "and" : " "}${
                    departedRequests.length
                  } departed `
                : null}
              request/s.
            </span>
          </div>
          {requests.length ? (
            <div className="mt-2 flex flex-col gap-2 rounded max-h-96 overflow-y-auto">
              {requests.map((r: IRequest, i: number) => {
                return (
                  <div key={i} className="px-3 py-2 border rounded">
                    <span className="block font-medium">
                      {r.vehicle?.name} - {r.vehicle?.plateNumber}
                    </span>
                    <span className="block">
                      Requested by{" "}
                      <span className="font-medium">
                        {r.createdBy.firstName} {r.createdBy.lastName}
                      </span>
                    </span>
                    <span className="block">
                      {r.expectedDeparture && (
                        <span>
                          Expected Departure:{" "}
                          <span className="font-medium text-green-800">
                            {new Date(r.expectedDeparture).toLocaleString()}
                          </span>
                        </span>
                      )}
                    </span>
                    <span className="block">
                      {r.expectedReturn && (
                        <span>
                          Expected Return:{" "}
                          <span className="font-medium text-orange-600">
                            {new Date(r.expectedReturn).toLocaleString()}
                          </span>
                        </span>
                      )}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
