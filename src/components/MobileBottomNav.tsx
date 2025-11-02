import { Home, Search, User, Menu, ShoppingBag } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { motion } from 'framer-motion';
import { useState } from 'react';
import MobileAccountDialog from './MobileAccountDialog';

export default function MobileBottomNav() {
  const location = useLocation();
  const { cartCount } = useCart();
  const [showAccountDialog, setShowAccountDialog] = useState(false);

  const navItems = [
    { name: 'Home', icon: Home, path: '/', type: 'link' },
    { name: 'Services', icon: Search, path: '/services', type: 'link' },
    { name: 'Cart', icon: ShoppingBag, path: '/cart', badge: cartCount, type: 'link' },
    { name: 'Account', icon: User, path: '/account', type: 'button' },
  ];

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    if (path === '/account') {
      return location.pathname.startsWith('/account');
    }
    return location.pathname.startsWith(path);
  };

  const handleClick = (item: typeof navItems[0], e: React.MouseEvent) => {
    if (item.type === 'button' && item.name === 'Account') {
      e.preventDefault();
      setShowAccountDialog(true);
    }
  };

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            const content = (
              <>
                {active && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-primary-600 rounded-b-full"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                
                <div className={`relative ${active ? 'text-primary-600' : 'text-gray-500'}`}>
                  <Icon className={`h-6 w-6 ${active ? 'scale-110' : ''} transition-transform`} />
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </div>
                
                <span className={`text-xs mt-1 font-medium ${active ? 'text-primary-600' : 'text-gray-500'}`}>
                  {item.name}
                </span>
              </>
            );

            return item.type === 'button' ? (
              <button
                key={item.name}
                onClick={(e) => handleClick(item, e)}
                className="relative flex flex-col items-center justify-center flex-1 h-full"
              >
                {content}
              </button>
            ) : (
              <Link
                key={item.name}
                to={item.path}
                className="relative flex flex-col items-center justify-center flex-1 h-full"
              >
                {content}
              </Link>
            );
          })}
        </div>
        
        {/* Safe area for iOS */}
        <div className="h-[env(safe-area-inset-bottom)] bg-white"></div>
      </nav>

      {/* Mobile Account Dialog */}
      <MobileAccountDialog 
        isOpen={showAccountDialog} 
        onClose={() => setShowAccountDialog(false)} 
      />
    </>
  );
}
