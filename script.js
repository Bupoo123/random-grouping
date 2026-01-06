class GroupingSoftware {
    constructor() {
        this.names = [];
        this.groups = [];
        this.currentIndex = 0;
        this.groupCount = 3;
        this.isSpinning = false;
        this.currentRotation = 0; // 跟踪当前转盘角度
        this.groupColors = [
            '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', 
            '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd',
            '#00d2d3', '#ff9ff3'
        ];
        
        this.initializeElements();
        this.bindEvents();
    }
    
    initializeElements() {
        this.namesInput = document.getElementById('names');
        this.groupCountInput = document.getElementById('groupCount');
        this.startBtn = document.getElementById('startBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.newGroupBtn = document.getElementById('newGroupBtn');
        this.wheel = document.getElementById('wheel');
        this.currentPersonName = document.getElementById('currentPersonName');
        this.realTimeGroups = document.getElementById('realTimeGroups');
        this.groupsContainer = document.getElementById('groupsContainer');
        
        this.inputSection = document.querySelector('.input-section');
        this.wheelSection = document.querySelector('.wheel-section');
        this.resultsSection = document.querySelector('.results-section');
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGrouping());
        this.nextBtn.addEventListener('click', () => this.assignNextPerson());
        this.resetBtn.addEventListener('click', () => this.resetGrouping());
        this.newGroupBtn.addEventListener('click', () => this.startNewGrouping());
        
        this.groupCountInput.addEventListener('change', () => {
            let value = parseInt(this.groupCountInput.value);
            if (value < 1) value = 1;
            if (value > 10) value = 10;
            this.groupCountInput.value = value;
        });
    }
    
    startGrouping() {
        const namesText = this.namesInput.value.trim();
        if (!namesText) {
            alert('请输入人员名单！');
            return;
        }
        
        this.names = namesText.split('\n')
            .map(name => name.trim())
            .filter(name => name !== '');
            
        if (this.names.length === 0) {
            alert('请输入有效的人员名单！');
            return;
        }
        
        if (this.names.length > 100) {
            alert('人员数量不能超过100人！');
            return;
        }
        
        this.groupCount = parseInt(this.groupCountInput.value);
        this.currentIndex = 0;
        this.currentRotation = 0; // 重置转盘角度
        
        // 初始化分组
        this.initializeGroups();
        
        // 打乱人员顺序
        this.shuffleNames();
        
        // 显示转盘界面
        this.inputSection.style.display = 'none';
        this.wheelSection.style.display = 'block';
        this.resultsSection.style.display = 'none';
        
        // 重置转盘位置
        this.wheel.style.transition = 'none';
        this.wheel.style.transform = 'rotate(0deg)';
        
        // 创建转盘分段
        this.createWheelSegments();
        
        // 准备第一个人员
        this.prepareNextPerson();
        
        // 更新实时分组显示
        this.updateRealTimeGroups();
    }
    
    initializeGroups() {
        this.groups = Array.from({length: this.groupCount}, () => []);
        
        // 计算每个组应该有多少人（均分算法）
        const totalPeople = this.names.length;
        const baseCount = Math.floor(totalPeople / this.groupCount);
        const remainder = totalPeople % this.groupCount;
        
        // 设置每个组的目标人数
        this.groupTargets = Array(this.groupCount).fill(baseCount);
        for (let i = 0; i < remainder; i++) {
            this.groupTargets[i]++;
        }
    }
    
    shuffleNames() {
        // Fisher-Yates 洗牌算法
        for (let i = this.names.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.names[i], this.names[j]] = [this.names[j], this.names[i]];
        }
    }
    
    createWheelSegments() {
        // 清空转盘内容
        this.wheel.innerHTML = '';
        
        const segmentAngle = 360 / this.groupCount;
        
        // 使用SVG创建精确的扇形分段
        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("width", "100%");
        svg.setAttribute("height", "100%");
        svg.setAttribute("viewBox", "0 0 400 400");
        
        const centerX = 200;
        const centerY = 200;
        const radius = 190;
        
        for (let i = 0; i < this.groupCount; i++) {
            let startAngle, endAngle, pathData;
            
            // 彻底修复：重新设计两组情况下的分段
            if (this.groupCount === 2) {
                // 第1组：10-190度（确保指针在0度位置位于第一组内）
                // 第2组：190-10度
                startAngle = (i === 0) ? 10 : 190;
                endAngle = (i === 0) ? 190 : 10;
                
                // 计算扇形路径的起点和终点
                const startRad = startAngle * Math.PI / 180;
                const endRad = endAngle * Math.PI / 180;
                
                const x1 = centerX + radius * Math.cos(startRad);
                const y1 = centerY + radius * Math.sin(startRad);
                const x2 = centerX + radius * Math.cos(endRad);
                const y2 = centerY + radius * Math.sin(endRad);
                
                // 绘制顺时针方向的半圆
                pathData = [
                    `M ${centerX} ${centerY}`,
                    `L ${x1} ${y1}`,
                    `A ${radius} ${radius} 0 1 1 ${x2} ${y2}`,
                    "Z"
                ].join(" ");
            } else {
                // 正常情况：从0度开始均分
                startAngle = i * segmentAngle;
                endAngle = (i + 1) * segmentAngle;
                
                // 计算扇形路径
                const startRad = startAngle * Math.PI / 180;
                const endRad = endAngle * Math.PI / 180;
                
                const x1 = centerX + radius * Math.cos(startRad);
                const y1 = centerY + radius * Math.sin(startRad);
                const x2 = centerX + radius * Math.cos(endRad);
                const y2 = centerY + radius * Math.sin(endRad);
                
                const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
                
                pathData = [
                    `M ${centerX} ${centerY}`,
                    `L ${x1} ${y1}`,
                    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                    "Z"
                ].join(" ");
            }
            
            const path = document.createElementNS(svgNS, "path");
            path.setAttribute("d", pathData);
            path.setAttribute("fill", this.groupColors[i]);
            path.setAttribute("stroke", "#fff");
            path.setAttribute("stroke-width", "2");
            svg.appendChild(path);
            
            // 修复：特殊处理两组的标签位置
            let labelAngle;
            if (this.groupCount === 2) {
                labelAngle = (i === 0) ? 100 : 280; // 第1组标签在右侧，第2组标签在左侧
            } else {
                labelAngle = startAngle + segmentAngle / 2;
            }
            
            const labelRad = labelAngle * Math.PI / 180;
            const labelX = centerX + (radius * 0.7) * Math.cos(labelRad);
            const labelY = centerY + (radius * 0.7) * Math.sin(labelRad);
            
            const text = document.createElementNS(svgNS, "text");
            text.setAttribute("x", labelX);
            text.setAttribute("y", labelY);
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("dominant-baseline", "middle");
            text.setAttribute("fill", "white");
            text.setAttribute("font-size", "18");
            text.setAttribute("font-weight", "bold");
            text.textContent = `第${i + 1}组`;
            svg.appendChild(text);
        }
        
        this.wheel.appendChild(svg);
        
        // 添加中心圆
        const center = document.createElement('div');
        center.className = 'wheel-center';
        center.innerHTML = '<span id="currentPersonName"></span>';
        this.wheel.appendChild(center);
        
        this.currentPersonName = document.getElementById('currentPersonName');
    }
    
    prepareNextPerson() {
        if (this.currentIndex < this.names.length) {
            this.currentPersonName.textContent = this.names[this.currentIndex];
        }
    }
    
    assignNextPerson() {
        if (this.isSpinning || this.currentIndex >= this.names.length) {
            return;
        }
        
        this.isSpinning = true;
        const currentPerson = this.names[this.currentIndex];
        
        // 计算可分配的分组（未达到目标人数的组）
        const availableGroups = this.groups
            .map((group, index) => ({group, index, currentSize: group.length}))
            .filter(item => item.currentSize < this.groupTargets[item.index])
            .map(item => item.index);
        
        if (availableGroups.length === 0) {
            this.finishGrouping();
            return;
        }
        
        // 随机选择一个可分配的分组
        const randomGroupIndex = availableGroups[Math.floor(Math.random() * availableGroups.length)];
        
        // 转盘动画
        this.spinWheel(randomGroupIndex, () => {
            // 分配人员到分组
            this.groups[randomGroupIndex].push(currentPerson);
            this.currentIndex++;
            
            // 更新实时分组显示
            this.updateRealTimeGroups();
            
            if (this.currentIndex >= this.names.length) {
                this.finishGrouping();
            } else {
                this.prepareNextPerson();
                this.isSpinning = false;
            }
        });
    }
    
    spinWheel(targetGroupIndex, callback) {
        const totalGroups = this.groupCount;
        const segmentAngle = 360 / totalGroups;
        
        let targetSegmentMiddleAngle;
        
        // 彻底修复：重新设计两组的中间角度
        if (totalGroups === 2) {
            // 第1组中间：100度（右侧），第2组中间：280度（左侧）
            targetSegmentMiddleAngle = (targetGroupIndex === 0) ? 100 : 280;
        } else {
            // 正常情况：目标分段的中间位置
            targetSegmentMiddleAngle = targetGroupIndex * segmentAngle + (segmentAngle / 2);
        }
        
        // 计算需要旋转的角度
        const currentAngle = this.currentRotation % 360;
        
        // 计算从当前位置到目标位置的顺时针旋转角度
        let rotationNeeded = (targetSegmentMiddleAngle - currentAngle + 360) % 360;
        
        // 如果旋转角度为0，添加一个完整的旋转避免无动画
        if (rotationNeeded === 0) {
            rotationNeeded = 360;
        }
        
        // 确保每次都有多圈旋转效果
        const minFullRotations = 3;
        const targetAngle = this.currentRotation + rotationNeeded + (360 * minFullRotations);
        
        // 设置转盘动画
        this.wheel.style.transition = 'transform 3s cubic-bezier(0.2, 0.8, 0.2, 1)';
        this.wheel.style.transform = `rotate(${targetAngle}deg)`;
        
        // 更新当前旋转角度为完整的目标角度
        this.currentRotation = targetAngle;
        
        console.log(`分配第${targetGroupIndex + 1}组: 当前角度=${currentAngle}, 目标分段中间=${targetSegmentMiddleAngle}, 需要旋转=${rotationNeeded}, 目标角度=${targetAngle}`);
        
        // 在动画结束时执行回调
        const onAnimationEnd = () => {
            this.wheel.removeEventListener('transitionend', onAnimationEnd);
            callback();
        };
        
        this.wheel.addEventListener('transitionend', onAnimationEnd);
    }
    
    updateRealTimeGroups() {
        this.realTimeGroups.innerHTML = '';
        
        this.groups.forEach((group, index) => {
            const groupElement = document.createElement('div');
            groupElement.className = 'real-time-group';
            
            const groupTitle = document.createElement('h4');
            groupTitle.textContent = `第${index + 1}组 (${group.length}/${this.groupTargets[index]}人)`;
            groupTitle.style.color = this.groupColors[index];
            
            const memberList = document.createElement('ul');
            memberList.className = 'real-time-members';
            
            group.forEach(member => {
                const memberItem = document.createElement('li');
                memberItem.textContent = member;
                memberList.appendChild(memberItem);
            });
            
            groupElement.appendChild(groupTitle);
            groupElement.appendChild(memberList);
            this.realTimeGroups.appendChild(groupElement);
        });
    }
    
    finishGrouping() {
        this.displayResults();
        this.wheelSection.style.display = 'none';
        this.resultsSection.style.display = 'block';
        this.isSpinning = false;
    }
    
    displayResults() {
        this.groupsContainer.innerHTML = '';
        
        this.groups.forEach((group, index) => {
            const groupElement = document.createElement('div');
            groupElement.className = 'group';
            
            const groupTitle = document.createElement('h3');
            groupTitle.textContent = `第${index + 1}组 (${group.length}人)`;
            groupTitle.style.color = this.groupColors[index];
            
            const memberList = document.createElement('ul');
            memberList.className = 'member-list';
            
            group.forEach(member => {
                const memberItem = document.createElement('li');
                memberItem.textContent = member;
                memberList.appendChild(memberItem);
            });
            
            groupElement.appendChild(groupTitle);
            groupElement.appendChild(memberList);
            this.groupsContainer.appendChild(groupElement);
        });
    }
    
    resetGrouping() {
        this.isSpinning = false;
        this.wheel.style.transition = 'none';
        this.wheel.style.transform = 'rotate(0deg)';
        this.currentRotation = 0;
        setTimeout(() => {
            this.startGrouping();
        }, 100);
    }
    
    startNewGrouping() {
        this.resultsSection.style.display = 'none';
        this.inputSection.style.display = 'block';
        this.namesInput.value = '';
        this.groupCountInput.value = '3';
    }
}

// 初始化软件
document.addEventListener('DOMContentLoaded', () => {
    new GroupingSoftware();
});