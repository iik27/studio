"use client"

import { useToast } from "@/hooks/use-toast"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

export function Toaster() {
  const { toasts } = useToast()
  const pathname = usePathname()
  const isPosPage = pathname === '/pos'

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport 
        className={cn(
          isPosPage && "sm:top-0 sm:left-1/2 sm:-translate-x-1/2 sm:flex-col"
        )}
      />
    </ToastProvider>
  )
}
