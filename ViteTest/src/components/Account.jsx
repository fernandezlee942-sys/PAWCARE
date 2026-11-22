import './css/Account.css'
import './css/HomeStyle.css'
import BannerBottom from './BannerBottom'
import BannerTop from './BannerTop'


import { Account as AccountScript} from '../js/Account'


import RegisterAcc from './AccForm/RegisterAcc'
import Login from './AccForm/Login'
function Account(){

    return(
        <div className="container ContentWrapper">
            <BannerTop/>

            <Login/>
            <RegisterAcc/>

            <BannerBottom/>
        </div>
    )
}
export default Account