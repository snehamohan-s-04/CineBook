interface CustomerFooterProps {
  onOpenAdminPortal: () => void;
}

export function CustomerFooter({ onOpenAdminPortal }: CustomerFooterProps) {
  return (
    <footer className="no-print border-t border-outline-variant bg-surface-container-low/60 mt-12">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-on-surface-variant">
        <span>CineBook Cinema Ticketing · 2026</span>
        <button
          type="button"
          onClick={onOpenAdminPortal}
          className="font-label font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150 cursor-pointer py-1"
        >
          Admin Portal
        </button>
      </div>
    </footer>
  );
}
