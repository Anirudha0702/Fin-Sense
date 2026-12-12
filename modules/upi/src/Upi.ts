import { requireNativeModule } from 'expo-modules-core';

export type TApp={
    packageName:string,
    appName:string
    appIcon:string
}

type UpiType = {
  hello(): string;
 getAvailableUpiApps():Promise<TApp[]>
};

const Upi =
  requireNativeModule<UpiType>('Upi');

export default Upi;