import { logoutApi } from '../../api/auth/Auth'
import { useAuthStore } from '../../api/store/authStore'
import { useNavigate } from 'react-router-dom';
function ProductPage(){
    const navigate = useNavigate()

    const logout = async () => {

        try{
            const data = await logoutApi()

            if(data.result ==='Y'){
                useAuthStore.getState().clear(false)
                alert("로그아웃이 정상적으로 완료되었습니다.");
                navigate('/')
            }
        }catch (e){
            console.error('로그아웃 실패', e);
        }
        
    }

    return(
        <div>
            <span>안녕하세요</span>
            <button onClick={logout}>로그아웃</button>
        </div>
    );
}


export default ProductPage