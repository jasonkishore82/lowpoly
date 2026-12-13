/** Small stroke icons (24px grid, drawn at 16px). They inherit colour from the text. */
const base = {
  width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}
const icon = (children) => function Icon(props) { return <svg {...base} {...props}>{children}</svg> }

export const SunIcon = icon(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></>)
export const MoonIcon = icon(<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />)
export const SearchIcon = icon(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>)
export const FrameIcon = icon(<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />)
export const CameraIcon = icon(<><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.5" r="3.5" /></>)
export const DownloadIcon = icon(<path d="M12 4v11M7 10l5 5 5-5M5 20h14" />)
export const CopyIcon = icon(<><rect x="8" y="8" width="12" height="12" rx="1.5" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>)
export const CheckIcon = icon(<path d="m5 12.5 4.5 4.5L19 7.5" />)
export const ResetIcon = icon(<><path d="M4 12a8 8 0 1 0 2.5-5.8" /><path d="M4 4v4h4" /></>)
export const ShuffleIcon = icon(<path d="M16 4h4v4M4 20 20 4M20 16v4h-4M15 15l5 5M4 4l5 5" />)

/** Brand mark: a faceted gem, flat fills only. */
export function LogoMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2 21 8.5 17.5 21h-11L3 8.5z" fill="currentColor" opacity=".35" />
      <path d="M12 2 17.5 21h-11z" fill="currentColor" opacity=".7" />
      <path d="M12 2 21 8.5 12 11 3 8.5z" fill="currentColor" />
    </svg>
  )
}

export const WireframeIcon = icon(<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9zM12 3v18M4 7.5l16 9M20 7.5l-16 9" />)
export const RotateIcon = icon(<><path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M20 4v4h-4" /></>)
export const GridIcon = icon(<path d="M4 4h16v16H4zM4 9.33h16M4 14.66h16M9.33 4v16M14.66 4v16" />)
export const ExpandIcon = icon(<path d="M15 4h5v5M9 20H4v-5M20 4l-6 6M4 20l6-6" />)
