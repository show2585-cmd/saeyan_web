import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import { AboutPage } from '@/pages/about'
import { ContactPage } from '@/pages/contact'
import { GuidePage } from '@/pages/guide'
import { NotFoundPage } from '@/pages/not-found'
import { OwnedPage } from '@/pages/owned'
import { WorksPage } from '@/pages/works'
import { routePaths } from '@/shared/config'
import { SiteLayout } from '@/widgets/site-layout'

const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [
      { path: routePaths.about, element: <AboutPage /> },
      { path: routePaths.works, element: <WorksPage /> },
      { path: routePaths.guide, element: <GuidePage /> },
      { path: routePaths.owned, element: <OwnedPage /> },
      { path: routePaths.contact, element: <ContactPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}
