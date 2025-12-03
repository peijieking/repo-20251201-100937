// DOM元素引用
const video = document.getElementById('video');
const cameraScreen = document.getElementById('cameraScreen');
const canvas = document.getElementById('canvas');
const shutterBtn = document.getElementById('shutterBtn');
const polaroidPaper = document.getElementById('polaroidPaper');
const paperPhoto = document.getElementById('paperPhoto');
const photoWall = document.getElementById('photoWall');

// 初始化摄像头
async function initCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 1280, height: 720 },
            audio: false 
        });
        video.srcObject = stream;
        cameraScreen.srcObject = stream;
    } catch (error) {
        console.error('无法访问摄像头:', error);
        alert('无法访问摄像头，请检查权限设置');
    }
}

// 闪光灯效果
function triggerFlash() {
    const flash = document.createElement('div');
    flash.className = 'flash active';
    document.body.appendChild(flash);
    setTimeout(() => {
        flash.classList.remove('active');
        setTimeout(() => {
            document.body.removeChild(flash);
        }, 300);
    }, 150);
}

// 拍照功能
function takePhoto() {
    // 触发闪光灯
    triggerFlash();
    
    // 从视频流中捕获帧
    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // 获取照片数据URL
    const photoDataUrl = canvas.toDataURL('image/png');
    
    // 显示相纸弹出动画
    const paperTray = document.querySelector('.paper-tray');
    const newPaper = document.createElement('div');
    newPaper.className = 'polaroid-paper';
    newPaper.innerHTML = `
        <div class="paper-content">
            <img src="${photoDataUrl}" alt="照片">
        </div>
        <div class="paper-info">
            POLAROID • INSTANT • © ${new Date().getFullYear()}
        </div>
    `;
    paperTray.appendChild(newPaper);

    // 延迟触发弹出动画
    setTimeout(() => {
        newPaper.classList.add('pop-out');
    }, 100);

    // 3秒后将照片添加到照片墙
    setTimeout(() => {
        newPaper.remove();
        addToPhotoWall(photoDataUrl);
    }, 3000);
}

// 添加照片到照片墙
function addToPhotoWall(photoDataUrl) {
    const photoItem = document.createElement('div');
    photoItem.className = 'photo-item';
    photoItem.draggable = true;
    
    const img = document.createElement('img');
    img.src = photoDataUrl;
    
    photoItem.appendChild(img);
    
    // 添加到照片墙顶部
    const firstChild = photoWall.querySelector('.photo-item');
    if (firstChild) {
        photoWall.insertBefore(photoItem, firstChild);
    } else {
        photoWall.appendChild(photoItem);
    }
    
    // 设置拖拽事件
    setupDragAndDrop(photoItem);
}

// 设置拖拽功能
function setupDragAndDrop(element) {
    let draggedElement = null;
    let placeholder = null;
    
    element.addEventListener('dragstart', (e) => {
        draggedElement = element;
        element.style.opacity = '0.4';
        element.style.transform = 'rotate(5deg)';
        
        // 创建占位符
        placeholder = document.createElement('div');
        placeholder.className = 'photo-item placeholder';
        placeholder.style.height = element.offsetHeight + 'px';
        placeholder.style.opacity = '0.5';
        placeholder.style.background = 'rgba(139, 69, 19, 0.1)';
        placeholder.style.border = '2px dashed #8B4513';
        placeholder.style.boxSizing = 'border-box';
        
        element.parentNode.insertBefore(placeholder, element);
    });
    
    element.addEventListener('dragend', (e) => {
        element.style.opacity = '1';
        element.style.transform = '';
        
        if (placeholder && placeholder.parentNode) {
            placeholder.parentNode.removeChild(placeholder);
        }
        
        draggedElement = null;
        placeholder = null;
    });
    
    element.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        if (placeholder && draggedElement !== element) {
            const rect = element.getBoundingClientRect();
            const y = e.clientY - rect.top;
            const height = rect.height;
            
            if (y < height / 2) {
                element.parentNode.insertBefore(placeholder, element);
            } else {
                element.parentNode.insertBefore(placeholder, element.nextSibling);
            }
        }
    });
    
    element.addEventListener('drop', (e) => {
        e.preventDefault();
        
        if (draggedElement && draggedElement !== element && placeholder) {
            const parent = photoWall;
            const dropTarget = placeholder.nextElementSibling === element ? element : placeholder;
            
            if (dropTarget) {
                parent.insertBefore(draggedElement, dropTarget);
            } else {
                parent.appendChild(draggedElement);
            }
        }
    });
    
    // 为照片墙本身添加drop事件
    photoWall.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
    
    photoWall.addEventListener('drop', (e) => {
        e.preventDefault();
        
        if (draggedElement && placeholder) {
            photoWall.appendChild(draggedElement);
        }
    });
}

// 拍照按钮点击事件
shutterBtn.addEventListener('click', takePhoto);

// 页面加载完成后初始化摄像头
window.addEventListener('load', initCamera);