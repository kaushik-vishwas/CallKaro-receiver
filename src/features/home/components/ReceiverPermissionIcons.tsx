import React from 'react';
import {Image} from 'react-native';
import {receiverAssetIcons} from '../../../assets/icons';

type IconProps = {
  size?: number;
};

function AssetIcon({
  source,
  size = 56,
}: IconProps & {source: (typeof receiverAssetIcons)[keyof typeof receiverAssetIcons]}) {
  return (
    <Image
      source={source}
      style={{width: size, height: size}}
      resizeMode="contain"
    />
  );
}

export function MicIcon({size = 120}: IconProps): React.JSX.Element {
  return <AssetIcon source={receiverAssetIcons.micIcon} size={size} />;
}

export function CamIcon({size = 120}: IconProps): React.JSX.Element {
  return <AssetIcon source={receiverAssetIcons.camIcon} size={size} />;
}

export function NotIcon({size = 120}: IconProps): React.JSX.Element {
  return <AssetIcon source={receiverAssetIcons.notIcon} size={size} />;
}

export function CoinAssetIcon({size = 56}: IconProps): React.JSX.Element {
  return <AssetIcon source={receiverAssetIcons.coinIcon} size={size} />;
}
