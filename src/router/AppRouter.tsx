import { createBrowserRouter } from "react-router-dom";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AppointmentsPage } from "@/pages/AppointmentsPage";
import { BusinessPage } from "@/pages/BusinessPage";
import { ConversationsPage } from "@/pages/ConversationsPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { ServicesPage } from "@/pages/ServicesPage";

export const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <AdminLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "appointments", element: <AppointmentsPage /> },
      { path: "conversations", element: <ConversationsPage /> },
      { path: "services", element: <ServicesPage /> },
      { path: "business", element: <BusinessPage /> }
    ]
  }
]);
