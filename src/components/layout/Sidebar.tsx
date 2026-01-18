"use client";

import { Link } from "react-router-dom";
import { Home, Users, DollarSign, FileText, Wallet } from "lucide-react"; // Added Wallet icon
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { useLocation } from "react-router-dom"; // Import useLocation

const Sidebar = () => {
  const location = useLocation(); // Use useLocation hook
  const navItems = [
    {
      name: "Dashboard",
      href: "/",
      icon: Home,
    },
    {
      name: "Moradores",
      href: "/residents",
      icon: Users,
    },
    {
      name: "Mensalidades", // New item
      href: "/condo-fees",
      icon: Wallet, // New icon
    },
    {
      name: "Finanças",
      href: "/finances",
      icon: DollarSign,
    },
    {
      name: "Relatórios",
      href: "/reports",
      icon: FileText,
    },
  ];

  return (
    <div className="flex h-full max-h-screen flex-col gap-2 border-r bg-sidebar p-4">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold text-sidebar-primary">
          <span className="text-lg">CondoManager</span>
        </Link>
      </div>
      <div className="flex-1">
        <nav className="grid items-start gap-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                location.pathname === item.href && "bg-sidebar-accent text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4 mr-2" />
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;