
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="font-minecraft text-4xl md:text-5xl text-white drop-shadow-[0_4px_0_#4a4a4a]">
        Minecraft
      </h1>
      <h2 className="font-minecraft text-3xl md:text-4xl text-green-400 drop-shadow-[0_3px_0_#2a2a2a] mt-2">
        Quiz
      </h2>
    </header>
  );
};

export default Header;
