"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { HandHeart, Menu, X } from "lucide-react";
import styles from "./Navbar.module.css";

const Navbar = () => {

  const [open, setOpen] = useState(false);


  const menuItems = [
    { name: "Home", href: "/" },
    { name: "About", href: "/about" },
    { name: "Events", href: "/events" },
    { name: "Societies", href: "/societies" },
    { name: "Parish Hours", href: "/parish-hours" },
  ];


  return (
    <nav className={styles.navbar}>

      <div className={styles.container}>


        {/* Desktop Logo */}
        <Link href="/" className={styles.logo}>
          <Image
            src="/logo.png"
            alt="St Francis Parish"
            width={55}
            height={55}
            priority
          />
        </Link>



        {/* Hamburger */}
        <button
          className={styles.hamburger}
          onClick={() => setOpen(true)}
        >
          <Menu size={32}/>
        </button>



        {/* Menu Drawer */}

        <div className={`${styles.menu} ${open ? styles.open : ""}`}>


          {/* Close Button inside drawer */}

          <button
            className={styles.closeButton}
            onClick={() => setOpen(false)}
          >
            <X size={32}/>
          </button>



          {menuItems.map((item)=>(
            <Link
              key={item.name}
              href={item.href}
              className={styles.link}
              onClick={()=>setOpen(false)}
            >
              {item.name}
            </Link>
          ))}



          <Link
            href="/support"
            className={styles.support}
            onClick={()=>setOpen(false)}
          >
            <HandHeart size={21}/>
            Support
          </Link>



          {/* Bottom Logo */}

          <div className={styles.mobileLogo}>

            <Image
              src="/mobilenavpic.png"
              alt="St Francis Ideal Parish"
              width={200}
              height={200}
            />

          </div>


        </div>


      </div>



      {open && (
        <div
          className={styles.overlay}
          onClick={()=>setOpen(false)}
        />
      )}


    </nav>
  );
};


export default Navbar;