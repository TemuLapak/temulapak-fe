'use client';

import { useState } from 'react';
import { WorkspaceSidebar } from '@/components/layout/WorkspaceSidebar';
import { WorkspaceTopbar } from '@/components/layout/WorkspaceTopbar';

export function WorkspaceShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#FFFBF2] text-[#1F2937]">
      <WorkspaceSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <WorkspaceTopbar
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        />

        <main className="flex-1 w-full px-6 py-8 md:px-10 md:py-10">
          <div className="w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}