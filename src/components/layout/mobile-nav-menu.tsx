import { $, component$, useOnDocument, useSignal } from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import { LuMenu } from "@qwikest/icons/lucide";
import { navLinks } from "~/lib/site-link-sets";

const twButtonClasses = [
  "inline-flex min-h-11 min-w-11 items-center",
  "justify-center rounded-lg border border-line-action",
  "bg-surface-card p-2 text-brand-bright hover:border-brand-bright",
  "hover:bg-surface-chip focus-visible:outline-2",
  "focus-visible:outline-offset-2 focus-visible:outline-accent",
  "active:inset-ring-2 active:inset-ring-white/40",
  "aria-expanded:bg-surface-raised",
].join(" ");

const twMenuClasses = [
  "absolute top-full right-0 z-50 mt-3 w-48 space-y-1",
  "rounded-xl border border-line bg-surface p-2",
  "text-sm text-ink shadow-xl",
].join(" ");

const twMenuLinkClasses = [
  "flex min-h-11 items-center justify-between gap-3 rounded-md px-4 py-2",
  "text-ink hover:bg-surface-raised active:bg-white/15",
  "focus-visible:outline-2 focus-visible:outline-offset-2",
  "focus-visible:outline-accent",
].join(" ");

export default component$(() => {
  const menuOpen = useSignal(false);
  const menuRef = useSignal<HTMLElement>();
  const buttonRef = useSignal<HTMLElement>();

  const closeMenu = $(() => {
    menuOpen.value = false;
  });

  useOnDocument(
    "click",
    $((event: MouseEvent) => {
      if (
        menuOpen.value &&
        menuRef.value &&
        buttonRef.value &&
        !menuRef.value.contains(event.target as Node) &&
        !buttonRef.value.contains(event.target as Node)
      ) {
        closeMenu();
      }
    }),
  );

  return (
    <div
      id="mobile-navigation"
      aria-label="Mobile navigation"
      ref={menuRef}
      class="relative min-[961px]:hidden"
      onKeyDown$={(event) => {
        if (event.key === "Escape" && menuOpen.value) {
          menuOpen.value = false;
          buttonRef.value?.focus();
        }
      }}
      onFocusOut$={(event, element) => {
        if (!element.contains(event.relatedTarget as Node | null)) {
          menuOpen.value = false;
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={menuOpen.value ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen.value}
        aria-controls="mobile-navigation-links"
        onClick$={() => {
          menuOpen.value = !menuOpen.value;
        }}
        class={twButtonClasses}
      >
        <span aria-hidden="true">
          <LuMenu />
        </span>
      </button>

      <nav
        id="mobile-navigation-links"
        class={[twMenuClasses, { hidden: !menuOpen.value }]}
      >
        {navLinks.map((link) => {
          const Icon = link.icon;

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-label={link.label}
              download={link.download}
              onClick$={() => closeMenu()}
              class={twMenuLinkClasses}
            >
              <span>{link.label}</span>
              <span>{Icon && <Icon class="h-4 w-4" />}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
});
