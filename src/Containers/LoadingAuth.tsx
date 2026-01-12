import { BounceLoader } from "react-spinners"

const LoadingAuth = () => {
  return (
    <div>
      <div className='flex justify-center items-center min-h-screen'> 
        <BounceLoader size={40} color='#0084d1'/> </div>
    </div>
  )
}

export default LoadingAuth
