import type { ComponentType, ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export type Icon = ComponentType<IconProps>

const draw = (paths: ReactNode, solid = false): Icon =>
  function DrawnIcon(props: IconProps) {
    return (
      <svg
        aria-hidden="true"
        fill={solid ? 'currentColor' : 'none'}
        height="24"
        stroke={solid ? 'none' : 'currentColor'}
        strokeLinecap="square"
        strokeLinejoin="miter"
        strokeWidth="1.75"
        viewBox="0 0 24 24"
        width="24"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        {paths}
      </svg>
    )
  }

export const BackIcon = draw(<path d="M10 5l-7 7 7 7M4 12h17" />)

export const ChevronDownIcon = draw(<path d="M6 9.5l6 6 6-6" />)

export const ExternalIcon = draw(
  <path d="M10 5H4v15h15v-6M14 4h6v6M20 4l-9 9" />,
)

export const RiseIcon = draw(<path d="M12 20V6M6 11l6-6 6 6" />)

export const CloseIcon = draw(<path d="M6 6l12 12M18 6L6 18" />)

export const MenuIcon = draw(<path d="M4 8h16M4 16h10" />)

export const SearchIcon = draw(
  <path d="M8 4h6l3 3v6l-3 3H8l-3-3V7zM16 15l5 5" />,
)

export const CheckIcon = draw(<path d="M4 12.5L9.5 18 20 7" />)

export const SpinnerIcon = draw(<path d="M12 3h4l5 5v8l-5 5H8l-5-5" />)

export const WalletIcon = draw(
  <path d="M3 8V5h14v3M3 8h15l3 3v9H3zM21 12.5h-6v4h6" />,
)

export const TruckIcon = draw(
  <path d="M5 17H2V6h12v11H9M14 10h4l4 4v3h-2M16 17h-2M5 15h4v4H5zM16 15h4v4h-4z" />,
)

export const HealthIcon = draw(
  <path d="M5 4h5l2 2.5L14 4h5l3 3.5V12l-10 9L2 12V7.5zM5 12h4l1.5-3 3 6 1.5-3h4" />,
)

export const TrophyIcon = draw(
  <path d="M7 3h10v7l-3 4h-4l-3-4zM7 5H3v3l4 3M17 5h4v3l-4 3M12 14v4M7 21v-3h10v3z" />,
)

export const CivicIcon = draw(
  <path d="M3 9l9-6 9 6zM6 12v5M12 12v5M18 12v5M3 20.5h18" />,
)

export const BoltIcon = draw(
  <path d="M14 2L4 13.5h6.5L9 22l11-12.5h-7z" />,
  true,
)

export const HeartIcon = draw(
  <path d="M5.5 4H10l2 2.5L14 4h4.5L22 7.5V12L12 21 2 12V7.5z" />,
  true,
)

export const ShieldIcon = draw(
  <path
    clipRule="evenodd"
    d="M12 2l9 3.5V12c0 4.5-4 8-9 10-5-2-9-5.5-9-10V5.5zM7.5 11.3l3.5 3.5 5.7-5.7-1.3-1.3L11 12.2l-2.2-2.2z"
    fillRule="evenodd"
  />,
  true,
)

export const CodeFileIcon = draw(
  <path d="M4 3h10l6 6v12H4zM14 3v6h6M10 12.5L7.5 15l2.5 2.5M14 12.5l2.5 2.5-2.5 2.5" />,
)

export const EyeIcon = draw(<path d="M2 12l5-6h10l5 6-5 6H7zM10 10h4v4h-4z" />)

export const PencilIcon = draw(
  <path d="M4 20v-4.5L15.5 4 20 8.5 8.5 20zM12.5 7l4.5 4.5" />,
)

export const BinIcon = draw(
  <path d="M3 6h18M9 6V3h6v3M5.5 6L7 21h10l1.5-15M10 10.5v6M14 10.5v6" />,
)

export const ParcelIcon = draw(
  <path d="M12 2.5l9 5v9l-9 5-9-5v-9zM3 7.5l9 5 9-5M12 12.5v9M7.5 5l9 5" />,
)

export const PanelIcon = draw(<path d="M3 4h18v16H3zM9 4v16M9 11h12" />)

export const PhoneIcon = draw(<path d="M6 2h9l3 3v17H6zM10.5 18.5h3" />)

export const BikeIcon = draw(
  <path d="M4 13h4l1.5 1.5v3L8 19H4l-1.5-1.5v-3zM16 13h4l1.5 1.5v3L20 19h-4l-1.5-1.5v-3zM6 16l3-8h6l3 8M9 8l4 8h-1M14 5h2.5" />,
)
