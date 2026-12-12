import { create } from 'zustand';

type ShellState = {
  isDesktopSidebarCollapsed: boolean;
  isMobileSidebarOpen: boolean;
  isCommandBarOpen: boolean;
  toggleDesktopSidebar: () => void;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  toggleCommandBar: () => void;
};

export const useShellStore = create<ShellState>((set) => ({
  isDesktopSidebarCollapsed: false,
  isMobileSidebarOpen: false,
  isCommandBarOpen: false,
  toggleDesktopSidebar: () =>
    set((state) => ({
      isDesktopSidebarCollapsed: !state.isDesktopSidebarCollapsed,
    })),
  openMobileSidebar: () =>
    set({
      isMobileSidebarOpen: true,
    }),
  closeMobileSidebar: () =>
    set({
      isMobileSidebarOpen: false,
    }),
  toggleCommandBar: () =>
    set((state) => ({
      isCommandBarOpen: !state.isCommandBarOpen,
    })),
}));
