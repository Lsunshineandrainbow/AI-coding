#!/usr/bin/env node

import fs from "fs";

/**
 * MCP 协议规范要求每个服务器都要有：name：服务名称  version：服务版本
 * 创建获取版本号的函数
 */
export const getVersion = () => {
    // new URL("../package.json", import.meta.url) - 获取相对于当前文件的 package.json 路径
    // import.meta.url  这是 ES 模块 中的特殊对象，表示当前模块文件的绝对 URL。
    // readFileSync 同步读取文件内容
    const packageJson = fs.readFileSync(new URL("../package.json", import.meta.url), "utf8");
    const packageJsonObj = JSON.parse(packageJson);
    return packageJsonObj.version;
};

/**
 * 类型定义
 * 类型安全：确保天气数据结构正确
 */

// 天气数据的 TypeScript 接口定义
export interface WeatherData {
    coord: {
        lon: number;        // 经度
        lat: number;        // 纬度
    };
    weather: Array<{
        id: number;
        main: string;       // 主要天气状况
        description: string; // 天气描述
        icon: string;       // 天气图标代码
    }>;
    main: {
        temp: number;       // 当前温度 (Kelvin)
        feels_like: number; // 体感温度 (Kelvin)
        temp_min: number;   // 最低温度
        temp_max: number;   // 最高温度
        pressure: number;   // 气压
        humidity: number;   // 湿度
    };
    wind: {
        speed: number;      // 风速 (m/s)
        deg: number;        // 风向 (度)
    };
    name: string;           // 城市名称
    sys: {
        country: string;    // 国家代码
    };
}

// 天气预报的类型定义
export interface WeatherForecast {
     location: {
        lon: number;
        lat: number;
        name: string;
        country: string;
    };  // 复用WeatherData的location类型
    forecast: {
        forecastday: Array<{
            date: string;
            day: {
                maxtemp_c: number;  // 最高温度(摄氏度)
                maxtemp_f: number;   // 最高温度(华氏度)
                mintemp_c: number;  // 最低温度(摄氏度)
                mintemp_f: number;  // 最低温度(华氏度)
                condition: {
                    text: string;   // 天气描述
                    icon: string;   // 天气图标
                };
                chance_of_rain: number;  // 降雨概率
                humidity: number;   // 湿度
            }
        }>
    } 
}

/*
 * 格式化天气数据为用户友好的文本
 * 将 API 返回的原始数据转换成易读的格式
 * 格式化的天气报告字符串
*/

export const formatWeatherData = (data: WeatherData, unit: 'celsius' | 'fahrenheit' = 'celsius'): string => {
    // 将 Kelvin 转换为摄氏度或华氏度
    const kelvinToCelsius = (k: number) => k - 273.15;
    const kelvinToFahrenheit = (k: number) => (k - 273.15) * 9/5 + 32;
    
    const temp = unit === 'celsius' 
        ? `${kelvinToCelsius(data.main.temp).toFixed(1)}°C` 
        : `${kelvinToFahrenheit(data.main.temp).toFixed(1)}°F`;
        
    const feelsLike = unit === 'celsius' 
        ? `${kelvinToCelsius(data.main.feels_like).toFixed(1)}°C` 
        : `${kelvinToFahrenheit(data.main.feels_like).toFixed(1)}°F`;

    // 风速转换 (m/s 转 km/h 或 mph)
    const windSpeed = unit === 'celsius' 
        ? `${(data.wind.speed * 3.6).toFixed(1)} km/h` 
        : `${(data.wind.speed * 2.237).toFixed(1)} mph`;

    return `🌤️ **${data.name}, ${data.sys.country}** 的天气情况：

🌡️ **温度**: ${temp} (体感 ${feelsLike})
☁️ **天气**: ${data.weather[0].description}
💧 **湿度**: ${data.main.humidity}%
💨 **风速**: ${windSpeed}
🔽 **气压**: ${data.main.pressure} hPa
📍 **坐标**: ${data.coord.lat}, ${data.coord.lon}`;
};

/**
 * 添加 天气预报 格式化函数
 * 将多天预报数据转换成易读格式
 */

export const formatForcecastData = (data: WeatherForecast, unit: 'celsius' | 'fahrenheit' = 'celsius'):string => {
    let result = `**${data.location.name}**,${data.location.country}**的天气预报：\n\n`;
    data.forecast.forecastday.forEach((day, index) => {
        // 根据单位选择温度 
        const maxTemp = unit === 'celsius' ? `${day.day.maxtemp_c}°C` : `${day.day.maxtemp_f}°F`;
        const minTemp = unit === 'celsius' ? `${day.day.mintemp_c}°C` : `${day.day.mintemp_f}°F`;
        
        // 生成日期标签
        const dayLabel = index === 0 ? '今天' : index === 1 ? '明天' : `${index + 1}天后`;
        result+= `**${dayLabel} (${day.date})**
             温度: ${minTemp} ~ ${maxTemp}
            ☁️ 天气: ${day.day.condition.text}
            🌧️ 降雨概率: ${day.day.chance_of_rain}%
            💧 湿度: ${day.day.humidity}%
        `
    });
    return result;
}

// 校验城市名称是否合法
export const validateCityName = (city: string): boolean => {
    // 基本验证：不为空，长度合理
    if (!city || city.trim().length === 0) {
        return false;
    }
    
    if (city.length > 100) {
        return false;
    }
    
    // 允许字母、数字、空格、连字符、逗号、中文
    const validPattern = /^[a-zA-Z0-9\s\-,\u4e00-\u9fa5]+$/;
    return validPattern.test(city);
};