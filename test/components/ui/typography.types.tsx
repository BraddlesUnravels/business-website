import { Typography } from "~/components/ui/typography";

<Typography />;
<Typography variant="display" />;
<Typography variant="heading-1" />;
<Typography variant="heading-2" />;
<Typography variant="heading-3" />;
<Typography variant="body-large" />;
<Typography variant="body" />;
<Typography variant="small" />;
<Typography variant="eyebrow" />;
<Typography variant="x-small" />;
<Typography variant="caption" />;
<Typography variant="foot-note" />;

// @ts-expect-error Removed variant has no compatibility alias.
<Typography variant="header-text" />;
// @ts-expect-error Variants are a closed authoring contract.
<Typography variant="unknown" />;

<Typography as="h1" />;
<Typography as="h2" />;
<Typography as="h3" />;
<Typography as="h4" />;
<Typography as="h5" />;
<Typography as="h6" />;
<Typography as="p" />;
<Typography as="span" />;
<Typography as="div" />;
// @ts-expect-error Arbitrary intrinsic elements are not supported.
<Typography as="article" />;

<Typography tone="default" />;
<Typography tone="soft" />;
<Typography tone="muted" />;
<Typography tone="accent" />;
<Typography tone="brand" />;
<Typography tone="brand-muted" />;
<Typography tone="brand-bright" />;
<Typography tone="success" />;
<Typography tone="on-brand" />;
<Typography align="left" />;
<Typography align="center" />;
<Typography align="right" />;
// @ts-expect-error Removed tone has no alias.
<Typography tone="emerald" />;
// @ts-expect-error Removed tone has no alias.
<Typography tone="teal" />;
// @ts-expect-error Removed tone has no alias.
<Typography tone="brand-sec" />;
// @ts-expect-error Removed tone has no alias.
<Typography tone="brand-sec-bright" />;
// @ts-expect-error Tones are a closed authoring contract.
<Typography tone="unknown" />;
// @ts-expect-error Alignment is a closed authoring contract.
<Typography align="justify" />;
