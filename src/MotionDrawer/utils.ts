import {IModalAnimation, IModalAnimationOptions, TMaskAnimationConfig} from '../types';


/**
 * 遮罩動畫預設的時間與曲線 (秒)
 * 淡入: 先暗下來，內容再進來
 * 淡出: 晚一點才開始，內容快不見了背景才亮；兩個一起慢慢淡出的話，背景已經亮了、內容還淡淡地留著，看起來像殘影
 */
const defaultMaskOptions: Record<'enter'|'exit', IModalAnimationOptions> = {
    enter: {duration: .2, ease: 'easeOut'},
    exit: {duration: .2, delay: .05, ease: [.3, 0, .4, 1]},
};


/**
 * 遮罩淡入、淡出的時間與曲線，每層自己的遮罩與共用遮罩相同
 * @param step 進場或離場
 * @param maskAnimation 該層的遮罩動畫設定
 */
export const getMaskMotionOptions = (step: 'enter'|'exit', maskAnimation?: TMaskAnimationConfig): IModalAnimationOptions => {
    return {...defaultMaskOptions[step], ...maskAnimation?.[step]};
};


/**
 * 是否不播放動畫
 * - 環境不支援 Web Animations API (例如測試環境)
 * - 使用者開啟「減少動態效果」
 */
export const checkIsSkipMotion = (): boolean => {
    if(typeof Element === 'undefined' || typeof Element.prototype.animate !== 'function') return true;
    return typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};


/**
 * 不播放動畫時，直接套用進場動畫的最後一格
 * (例如置中的 transform，沒有套用版面會跑掉)
 * @param el
 * @param animation
 */
export const applyFinalKeyframe = (el: HTMLElement, animation?: IModalAnimation) => {
    if(!animation) return;

    Object.keys(animation.keyframes).forEach(name => {
        const value = animation.keyframes[name];
        const final = Array.isArray(value) ? value[value.length - 1]: value;
        el.style[name] = String(final);
    });
};
