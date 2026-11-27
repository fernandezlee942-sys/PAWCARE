import { useState } from 'react';
import './css/Account.css';
import './css/HomeStyle.css';
import BannerBottom from './BannerBottom';
import BannerTop from './BannerTop';
import RegisterAcc from './AccForm/RegisterAcc';
import Login from './AccForm/Login';

function Account() {
  const [isRegister, setIsRegister] = useState(false);

  return (
    <div className="container ContentWrapper">
      <BannerTop />
      {isRegister ? <RegisterAcc onSwitchToLogin={() => setIsRegister(false)} /> : <Login onSwitchToRegister={() => setIsRegister(true)} />}
      <BannerBottom />
    </div>
  );
}

export default Account;