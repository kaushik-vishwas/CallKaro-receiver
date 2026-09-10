import React from 'react';
import Svg, {Circle, Path, Rect} from 'react-native-svg';
import {Ionicons} from '@expo/vector-icons';

export type IconProps = {
  size?: number;
  color?: string;
};

export function BackIcon({size = 22, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 18L9 12L15 6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SearchIcon({size = 20, color = '#9CA3AF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={11} cy={11} r={6.5} stroke={color} strokeWidth={1.8} />
      <Path
        d="M16.5 16.5L20 20"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function ChevronRightIcon({size = 20, color = '#9CA3AF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 6L15 12L9 18"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ChevronDownIcon({size = 18, color = '#9CA3AF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 9L12 15L18 9"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SettingsIcon({size = 22, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={1.8} />
      <Path
        d="M19.4 15A1.7 1.7 0 0 0 19.8 16.7L19.9 16.9A2 2 0 1 1 17.1 19.7L16.9 19.6A1.7 1.7 0 0 0 15 19.2A1.7 1.7 0 0 0 13.3 20.6V21A2 2 0 1 1 10.7 21V20.6A1.7 1.7 0 0 0 9 19.2A1.7 1.7 0 0 0 7.1 19.6L6.9 19.7A2 2 0 1 1 4.1 16.9L4.2 16.7A1.7 1.7 0 0 0 4.6 15A1.7 1.7 0 0 0 3.2 13.3H3A2 2 0 1 1 3 10.7H3.2A1.7 1.7 0 0 0 4.6 9A1.7 1.7 0 0 0 4.2 7.3L4.1 7.1A2 2 0 1 1 6.9 4.3L7.1 4.4A1.7 1.7 0 0 0 9 4.8A1.7 1.7 0 0 0 10.7 3.4V3A2 2 0 1 1 13.3 3V3.4A1.7 1.7 0 0 0 15 4.8A1.7 1.7 0 0 0 16.9 4.4L17.1 4.3A2 2 0 1 1 19.9 7.1L19.8 7.3A1.7 1.7 0 0 0 19.4 9A1.7 1.7 0 0 0 20.8 10.7H21A2 2 0 1 1 21 13.3H20.8A1.7 1.7 0 0 0 19.4 15Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function LockIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={5} y={11} width={14} height={10} rx={2} stroke={color} strokeWidth={1.8} />
      <Path
        d="M8 11V8A4 4 0 0 1 16 8V11"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function BellIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4C9.2 4 7 6.2 7 9V13L5 16H19L17 13V9C17 6.2 14.8 4 12 4Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M10 18C10 19.1 10.9 20 12 20C13.1 20 14 19.1 14 18"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function LanguageIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.8} />
      <Path d="M3 12H21" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Path
        d="M12 3C14.5 5.5 15.5 8.5 15.5 12C15.5 15.5 14.5 18.5 12 21C9.5 18.5 8.5 15.5 8.5 12C8.5 8.5 9.5 5.5 12 3Z"
        stroke={color}
        strokeWidth={1.6}
      />
    </Svg>
  );
}

export function HelpIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.8} />
      <Path
        d="M9.5 9.5C9.5 8.1 10.6 7 12 7C13.4 7 14.5 8.1 14.5 9.5C14.5 10.6 13.8 11.3 12.8 11.7C12.3 11.9 12 12.3 12 12.8V13.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Circle cx={12} cy={17} r={1} fill={color} />
    </Svg>
  );
}

export function HeadsetIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 13V12A8 8 0 0 1 20 12V13"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Rect x={2} y={13} width={4} height={7} rx={2} stroke={color} strokeWidth={1.8} />
      <Rect x={18} y={13} width={4} height={7} rx={2} stroke={color} strokeWidth={1.8} />
      <Path d="M20 18H15" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function TrashIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7H20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M9 7V5H15V7" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path
        d="M6 7L7 19A2 2 0 0 0 9 21H15A2 2 0 0 0 17 19L18 7"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function LogoutIcon({size = 20, color = '#E11D48'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10 4H6A2 2 0 0 0 4 6V18A2 2 0 0 0 6 20H10"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M14 16L20 12L14 8"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M20 12H10" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function EyeIcon({size = 20, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2 12C4.5 7.5 8 5 12 5C16 5 19.5 7.5 22 12C19.5 16.5 16 19 12 19C8 19 4.5 16.5 2 12Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export function EyeOffIcon({size = 20, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 3L21 21"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M10.6 10.6A3 3 0 0 0 13.4 13.4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M6.7 6.8C4.4 8.2 2.8 10.2 2 12C4.5 16.5 8 19 12 19C13.7 19 15.3 18.5 16.7 17.7"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M9.9 5.2C10.6 5.1 11.3 5 12 5C16 5 19.5 7.5 22 12C21.4 13.1 20.6 14.1 19.7 15"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CheckIcon({size = 18, color = '#16A34A'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 13L10 18L19 7"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CheckCircleIcon({size = 18, color = '#16A34A'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} fill={color} />
      <Path
        d="M8 12.5L10.8 15.2L16 9.5"
        stroke="#fff"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CircleOutlineIcon({size = 16, color = '#9CA3AF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8} stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export function CloseIcon({size = 18, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 6L18 18M18 6L6 18"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function StarIcon({size = 14, color = '#B45309'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3L14.5 9H21L16 13.2L17.8 20L12 16.2L6.2 20L8 13.2L3 9H9.5L12 3Z"
        fill={color}
      />
    </Svg>
  );
}

export function HeartIcon({size = 14, color = '#BE185D'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 20S4 14.5 4 9.5C4 7 6 5 8.5 5C10.1 5 11.4 5.8 12 7C12.6 5.8 13.9 5 15.5 5C18 5 20 7 20 9.5C20 14.5 12 20 12 20Z"
        fill={color}
      />
    </Svg>
  );
}

export function MedalIcon({size = 18, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={14} r={5.5} stroke={color} strokeWidth={1.8} />
      <Path
        d="M9 9L7 3H10L12 7L14 3H17L15 9"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ArrowDownIcon({size = 16, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 5V19M12 19L6 13M12 19L18 13"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ArrowUpIcon({size = 16, color = '#BE185D'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 19V5M12 5L6 11M12 5L18 11"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function TransferIcon({size = 16, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 8H20L16 4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M17 16H4L8 20"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Clock with circular arrow — profile Transactions button */
export function TransactionHistoryIcon({
  size = 16,
  color = '#9F2FF7',
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8} stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 8V12L14.5 14.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M17.5 6.5A8 8 0 0 0 12 4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M17.5 6.5H14.8"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M17.5 6.5V9.2"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function UserIcon({size = 18, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={1.8} />
      <Path
        d="M5 20C5 16.7 8.1 14 12 14C15.9 14 19 16.7 19 20"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CameraIcon({size = 18, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 8H7L9 5H15L17 8H20A2 2 0 0 1 22 10V18A2 2 0 0 1 20 20H4A2 2 0 0 1 2 18V10A2 2 0 0 1 4 8Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={13} r={3.5} stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export function GalleryIcon({size = 18, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3} y={4} width={18} height={16} rx={2} stroke={color} strokeWidth={1.8} />
      <Circle cx={9} cy={10} r={2} stroke={color} strokeWidth={1.6} />
      <Path
        d="M3 16L8 12L12 15L16 11L21 16"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MailIcon({size = 18, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3} y={5} width={18} height={14} rx={2} stroke={color} strokeWidth={1.8} />
      <Path
        d="M4 7L12 13L20 7"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ScaleIcon({size = 18, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 3V21" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M6 21H18" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path
        d="M12 5L5 8L7.5 14H4.5L5 8"
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Path
        d="M12 5L19 8L16.5 14H19.5L19 8"
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function WarningIcon({size = 16, color = '#BE123C'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3L22 20H2L12 3Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M12 10V14" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={12} cy={17} r={1} fill={color} />
    </Svg>
  );
}

export function RefreshIcon({size = 18, color = '#FFFFFF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 12A8 8 0 1 1 12 4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M20 4V10H14"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ShieldIcon({size = 28, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3L20 6V12C20 16.5 16.5 20.2 12 21C7.5 20.2 4 16.5 4 12V6L12 3Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M9 12L11 14L15 10"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function BankIcon({size = 22, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 10L12 4L21 10" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M5 10V17" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M10 10V17" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M14 10V17" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M19 10V17" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M3 17H21" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M2 20H22" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function DownloadIcon({size = 18, color = '#FFFFFF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4V15M12 15L8 11M12 15L16 11"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M5 19H19" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function ExternalLinkIcon({size = 16, color = '#FFFFFF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14 5H19V10"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M19 5L11 13"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M10 6H6A2 2 0 0 0 4 8V18A2 2 0 0 0 6 20H16A2 2 0 0 0 18 18V14"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CoinIcon({size = 22}: {size?: number}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} fill="#FBBF24" />
      <Circle cx={12} cy={12} r={7} stroke="#F59E0B" strokeWidth={1.5} />
      <Path
        d="M12 7V17M9.5 9.5C9.5 9.5 10.2 8 12 8C13.8 8 14.5 9.5 14.5 9.5C14.5 11 12 11.2 12 12.8C12 14.4 13.8 14.8 14.5 14.8"
        stroke="#B45309"
        strokeWidth={1.3}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function PhoneIcon({size = 22, color = '#6B7280'}: IconProps) {
  return <Ionicons name="call-outline" size={size} color={color} />;
}

export function HomeIcon({size = 22, color = '#6B7280'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 11L12 4L20 11V19A1 1 0 0 1 19 20H5A1 1 0 0 1 4 19V11Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M10 20V14H14V20" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function WalletIcon({size = 22, color = '#6B7280'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3} y={6} width={18} height={13} rx={2} stroke={color} strokeWidth={1.8} />
      <Path d="M3 10H21" stroke={color} strokeWidth={1.8} />
      <Circle cx={17} cy={14.5} r={1.2} fill={color} />
    </Svg>
  );
}

export function ChartIcon({size = 22, color = '#6B7280'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 19H20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M7 16V11" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M12 16V7" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M17 16V13" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function ChatIcon({size = 22, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 6.5C5 5.1 6.1 4 7.5 4H16.5C17.9 4 19 5.1 19 6.5V13.5C19 14.9 17.9 16 16.5 16H10L6 19.5V16H7.5C6.1 16 5 14.9 5 13.5V6.5Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M8.5 8.5H15.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M8.5 11.5H13" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function ClockIcon({size = 22, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8} stroke={color} strokeWidth={1.8} />
      <Path d="M12 8V12L15 14" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function BoltIcon({size = 20, color = '#FFFFFF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M13 2L5 13H11L10 22L19 10H13L13 2Z"
        fill={color}
        stroke={color}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function MicIcon({size = 28, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={9} y={3} width={6} height={11} rx={3} stroke={color} strokeWidth={1.8} />
      <Path
        d="M6 11A6 6 0 0 0 18 11"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path d="M12 17V21" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function MoreIcon({size = 20, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={6} cy={12} r={1.6} fill={color} />
      <Circle cx={12} cy={12} r={1.6} fill={color} />
      <Circle cx={18} cy={12} r={1.6} fill={color} />
    </Svg>
  );
}

export function MoreVerticalIcon({size = 20, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={6} r={1.6} fill={color} />
      <Circle cx={12} cy={12} r={1.6} fill={color} />
      <Circle cx={12} cy={18} r={1.6} fill={color} />
    </Svg>
  );
}

export function SendIcon({size = 18, color = '#FFFFFF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 11.5L20 4L13.5 20L11 13L4 11.5Z"
        fill={color}
        stroke={color}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function EmojiIcon({size = 22, color = '#9CA3AF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.8} />
      <Circle cx={9} cy={10} r={1.2} fill={color} />
      <Circle cx={15} cy={10} r={1.2} fill={color} />
      <Path
        d="M8.5 14.5C9.5 16 10.7 16.8 12 16.8C13.3 16.8 14.5 16 15.5 14.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function DoubleCheckIcon({size = 16, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 12.5L6.5 16L13 8"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M10 13L12.5 16L21 7"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PurseIcon({size = 24, color = '#5B3A00'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 9H19L20 19A2 2 0 0 1 18 21H6A2 2 0 0 1 4 19L5 9Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M9 9V7A3 3 0 0 1 15 7V9"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function VerifiedBadgeIcon({size = 20}: {size?: number}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2L14.87 5.07L19.07 4.93L16.83 10.17L21.07 12L16.83 13.83L19.07 19.07L14.87 16.93L12 22L9.13 16.93L4.93 19.07L7.17 13.83L2.93 12L7.17 10.17L4.93 4.93L9.13 5.07L12 2Z"
        fill="#F0B429"
        stroke="#D49A25"
        strokeWidth={0.6}
        strokeLinejoin="round"
      />
      <Path
        d="M8.5 12.25L11.1 14.85L15.5 9.45"
        stroke="#FFFFFF"
        strokeWidth={2.1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function DocumentIcon({size = 22, color = '#EA580C'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 3H14L19 8V20A1 1 0 0 1 18 21H7A1 1 0 0 1 6 20V4A1 1 0 0 1 7 3Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M14 3V8H19" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M9 13H15" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M9 17H13" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function TicketIcon({size = 22, color = '#16A34A'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 9A2 2 0 0 0 5 11V13A2 2 0 0 0 3 15V18A1 1 0 0 0 4 19H20A1 1 0 0 0 21 18V15A2 2 0 0 0 19 13V11A2 2 0 0 0 21 9V6A1 1 0 0 0 20 5H4A1 1 0 0 0 3 6V9Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M12 8V16" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeDasharray="2 3" />
    </Svg>
  );
}

export function CopyIcon({size = 16, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={8} y={8} width={12} height={12} rx={2} stroke={color} strokeWidth={1.8} />
      <Path
        d="M6 16H5A2 2 0 0 1 3 14V5A2 2 0 0 1 5 3H14A2 2 0 0 1 16 5V6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function GiftIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={10} width={16} height={10} rx={2} stroke={color} strokeWidth={1.8} />
      <Path d="M12 10V20" stroke={color} strokeWidth={1.8} />
      <Path d="M4 13H20" stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 10C12 10 8.5 5.5 7 7C5.8 8.2 7.2 10 12 10Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M12 10C12 10 15.5 5.5 17 7C18.2 8.2 16.8 10 12 10Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ShareIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={18} cy={5} r={2.5} stroke={color} strokeWidth={1.8} />
      <Circle cx={6} cy={12} r={2.5} stroke={color} strokeWidth={1.8} />
      <Circle cx={18} cy={19} r={2.5} stroke={color} strokeWidth={1.8} />
      <Path d="M8.2 10.8L15.8 6.2" stroke={color} strokeWidth={1.8} />
      <Path d="M8.2 13.2L15.8 17.8" stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export function UsersIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={9} cy={8} r={3} stroke={color} strokeWidth={1.8} />
      <Path
        d="M3.5 18.5C3.5 15.5 5.8 13.5 9 13.5C12.2 13.5 14.5 15.5 14.5 18.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Circle cx={16.5} cy={8.5} r={2.5} stroke={color} strokeWidth={1.8} />
      <Path
        d="M15.5 13.8C17.8 14.1 19.5 15.7 19.5 18.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function MoneyBagIcon({size = 20, color = '#9F2FF7'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3} y={6} width={18} height={12} rx={2} stroke={color} strokeWidth={1.8} />
      <Circle cx={12} cy={12} r={2.5} stroke={color} strokeWidth={1.8} />
      <Path d="M3 9.5H5.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M18.5 14.5H21" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function ArrowRightIcon({size = 18, color = '#FFFFFF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12H19M19 12L13 6M19 12L13 18"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function TrophyIcon({size = 22, color = '#FFFFFF'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 4H16V9C16 11.2 14.2 13 12 13C9.8 13 8 11.2 8 9V4Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M8 6H5C5 8.5 6.5 10 8.5 10" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M16 6H19C19 8.5 17.5 10 15.5 10" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M12 13V16" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M9 20H15" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M10 16H14V18H10V16Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function CrownIcon({size = 18, color = '#E8B923'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 16L6 8L10 12L12 6L14 12L18 8L20 16H4Z"
        fill={color}
        stroke={color}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <Path d="M5 18H19" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function InfoIcon({size = 20, color = '#111827'}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.8} />
      <Path d="M12 10V16" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={12} cy={7.5} r={1} fill={color} />
    </Svg>
  );
}


