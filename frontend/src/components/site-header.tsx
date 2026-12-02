"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LogOutIcon,
  SearchIcon,
  Settings2Icon,
} from "lucide-react"

import { ConfirmLogoutDialog } from "@/components/confirm-logout-dialog"
import { NotificationBell } from "@/components/notification-bell"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useAuth } from "@/hooks/use-auth"
import { usePermission } from "@/hooks/use-permission"
import { PERMISSIONS } from "@/lib/permissions"
import { cn } from "@/lib/utils"

export type BreadcrumbItem = {
  label: string
  href?: string
}

function arabicInitials(name: string | null | undefined): string {
  if (!name?.trim()) return "؟"
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`
  }
  return name.slice(0, 2)
}

function normalizeCrumbs(
  breadcrumbs: Array<string | BreadcrumbItem> | undefined,
  title: string,
): BreadcrumbItem[] {
  if (!breadcrumbs?.length) return [{ label: title }]
  return breadcrumbs.map((c) =>
    typeof c === "string" ? { label: c } : c,
  )
}

export function SiteHeader({
  title = "لوحة التحكم",
  breadcrumbs,
}: {
  title?: string
  /** Crumbs after «الصفحة الرئيسية». Strings or `{ label, href? }`. */
  breadcrumbs?: Array<string | BreadcrumbItem>
}) {
  const { user, logout } = useAuth()
  const { can } = usePermission()
  const pathname = usePathname()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = React.useState("")
  const [logoutOpen, setLogoutOpen] = React.useState(false)

  const initials = arabicInitials(user?.fullName || user?.email)
  const crumbs = normalizeCrumbs(breadcrumbs, title)
  const canSearchEmployees =
    !user?.isPortalUser &&
    can([PERMISSIONS.VIEW_EMPLOYEE, PERMISSIONS.CREATE_EMPLOYEE])
  const canAccessSettings =
    !user?.isPortalUser && can(PERMISSIONS.MANAGE_COMPANY_POLICY)

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = searchQuery.trim()
    if (!q) {
      router.push("/employees")
      return
    }
    router.push(`/employees?search=${encodeURIComponent(q)}`)
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex h-(--header-height) shrink-0 items-center border-b border-border/70 bg-[#F8F9FA]/90 backdrop-blur-sm transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
        <div className="flex w-full items-center justify-between gap-4 px-4 py-2 lg:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger className="md:hidden" />
            <Separator
              orientation="vertical"
              className="mx-1 h-5 md:hidden data-vertical:self-auto"
            />
            <div className="min-w-0">
              <nav
                aria-label="مسار التنقل"
                className="flex flex-wrap items-center gap-x-1 truncate text-xs text-muted-foreground"
              >
                <Link
                  href="/dashboard"
                  className={cn(
                    "transition-colors hover:text-primary",
                    pathname === "/dashboard" && "font-medium text-primary",
                  )}
                >
                  الصفحة الرئيسية
                </Link>
                {crumbs.map((c, i) => {
                  const isLast = i === crumbs.length - 1
                  return (
                    <span key={`${c.label}-${i}`} className="inline-flex items-center gap-x-1">
                      <span className="text-muted-foreground/60">&gt;</span>
                      {c.href && !isLast ? (
                        <Link
                          href={c.href}
                          className={cn(
                            "transition-colors hover:text-primary",
                            pathname === c.href && "font-medium text-primary",
                          )}
                        >
                          {c.label}
                        </Link>
                      ) : (
                        <span
                          className={cn(
                            isLast && "font-medium text-primary",
                          )}
                          aria-current={isLast ? "page" : undefined}
                        >
                          {c.label}
                        </span>
                      )}
                    </span>
                  )
                })}
              </nav>
              <h1 className="truncate text-xl font-bold tracking-tight text-foreground">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {canSearchEmployees ? (
              <form
                onSubmit={handleSearchSubmit}
                className="relative hidden w-56 md:block lg:w-72"
              >
                <button
                  type="submit"
                  aria-label="بحث عن موظف"
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <SearchIcon className="size-4" />
                </button>
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث عن موظف..."
                  className="h-9 rounded-lg border-border bg-white pe-9 text-sm"
                />
              </form>
            ) : null}
            <NotificationBell />

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-9 rounded-full border border-primary/20 bg-primary/15 p-0 hover:bg-primary/20"
                    aria-label="قائمة الحساب"
                  />
                }
              >
                <Avatar className="size-9">
                  <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-52" sideOffset={8}>
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col gap-0.5 text-start">
                      <span className="text-sm font-medium">
                        {user?.fullName || "مستخدم"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {user?.email}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                {canAccessSettings ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        render={<Link href="/settings?tab=admin" />}
                      >
                        <Settings2Icon className="size-4" />
                        إعدادات الحساب
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setLogoutOpen(true)}
                >
                  <LogOutIcon className="size-4" />
                  تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <ConfirmLogoutDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        onConfirm={logout}
      />
    </>
  )
}
