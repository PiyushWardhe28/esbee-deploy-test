// Demo.jsx
import React, { memo } from 'react';
import Hero from '../components/Hero';
import Contact from '../components/Contact';
import NewsNUpdatedes from '../components/NewsNUpdatedes';
import Footer from '../components/Footer';
import Header from '../components/Header';
import Segments from '../components/Segements';
import ClientsFeedback from '../components/ClientsFeedback';
// import Innovation from '../components/Innovation';

// Memoize components to prevent unnecessary re-renders
const MemoizedHero = memo(Hero);
const MemoizedSegments = memo(Segments);
const MemoizedClientsFeedback = memo(ClientsFeedback);
const MemoizedNewsNUpdatedes = memo(NewsNUpdatedes);
const MemoizedContact = memo(Contact);
const MemoizedFooter = memo(Footer);
const MemoizedHeader = memo(Header);

const Demo = () => {
    return (
        <div>
            <MemoizedHeader />
            <main>
                <MemoizedHero />
                <MemoizedSegments />
                <MemoizedClientsFeedback />
                {/* <Innovation /> */}
                <MemoizedNewsNUpdatedes />
                <MemoizedContact />
            </main>
            <MemoizedFooter />
        </div>
    );
};

export default memo(Demo);