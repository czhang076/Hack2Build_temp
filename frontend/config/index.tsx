import { cookieStorage, createStorage } from 'wagmi'
import { avalancheFuji } from '@reown/appkit/networks' // 从 AppKit 导入网络类型
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'

// 1. 获取 Project ID 
export const projectId = '6d50877a493b4e545c2bbe12a50eb1a0' 

if (!projectId) throw new Error('Project ID is not defined')

// 2. 配置网络
export const networks = [avalancheFuji]

// 3. 配置 Wagmi 适配器
export const wagmiAdapter = new WagmiAdapter({
  storage: createStorage({
    storage: cookieStorage
  }),
  ssr: true,
  projectId,
  networks
})