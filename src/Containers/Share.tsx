import { FC } from 'react';
import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  FacebookIcon,
  WhatsappIcon,
} from 'react-share';
interface shareProps{
  url? : string,
  title? : string,
  text? : string
}
const Share : FC<shareProps> = ({ url, text }) => {
  return (
    <div>
      {/* <p className='text-sm py-3 text-center'>
        {t('Share This Product Link')} :
      </p> */}
      {
        <div className='flex flex-wrap gap-4 justify-center py-1'>
          <FacebookShareButton url={url!} title={text}>
            <FacebookIcon size={32} round className="hover:scale-120 transition-all transform duration-300"/>
          </FacebookShareButton>
          <TwitterShareButton url={url!} title={text}>
            <i className='fab fa-x-twitter hover:scale-120 transition-all transform duration-300 bg-black p-2 rounded-full text-white'></i>
            
          </TwitterShareButton>
          <WhatsappShareButton url={url!} title={text}>
            <WhatsappIcon size={32} round className="hover:scale-120 transition-all transform duration-300"/>
          </WhatsappShareButton>
        </div>
      }
    </div>
  );
};

export default Share;