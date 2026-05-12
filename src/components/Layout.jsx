import React from 'react';

const Layout = ({ title, subtitle, children }) => {
  return (
    <div className="flex flex-col h-screen bg-black text-on-background">
      {/* Header with Eye-Sier logo and title */}
      <header className="bg-black border-b-4 border-primary-container px-margin-page py-6 shrink-0 flex flex-col items-center justify-center text-center">
        <div className="flex flex-col items-center gap-1 mb-2">
          <span className="material-symbols-outlined text-primary-container" style={{fontSize: '64px'}}>visibility</span>
          <h1 className="font-headline-lg text-[40px] uppercase leading-tight text-primary-container">
            {title || 'EYE-SIER'}
          </h1>
        </div>
        {subtitle && (
          <h2 className="font-headline-md text-[32px] uppercase text-primary-container opacity-90">
            {subtitle}
          </h2>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-gutter md:px-margin-page py-8">
        {children}
      </main>

      {/* Footer Instructions */}
      <footer className="bg-black border-t-4 border-primary-container px-margin-page py-4 text-body-md text-on-surface-variant shrink-0">
        [+] Préc | [−] Suiv | [⏻] Conf | [⏻⏻] Retour
      </footer>
    </div>
  );
};

export default Layout;