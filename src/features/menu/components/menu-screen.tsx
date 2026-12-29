import { hasPermission } from '@/lib/access-control'
import { usePermissions } from '@/store/store.hooks'
import { ManagerMenu } from './manager-menu'
import { WaiterMenu } from './waiter-menu'

/** Managers run the menu; everyone else looks things up in it. */
export function MenuScreen() {
  return hasPermission(usePermissions(), 'menu.manage') ? <ManagerMenu /> : <WaiterMenu />
}
