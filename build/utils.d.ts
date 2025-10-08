#!/usr/bin/env node
/**
 * MCP 协议规范要求每个服务器都要有：name：服务名称  version：服务版本
 * 创建获取版本号的函数
 */
export declare const getVersion: () => any;
/**
 * 类型定义
 * 类型安全：确保天气数据结构正确
 */
export interface WeatherData {
    coord: {
        lon: number;
        lat: number;
    };
    weather: Array<{
        id: number;
        main: string;
        description: string;
        icon: string;
    }>;
    main: {
        temp: number;
        feels_like: number;
        temp_min: number;
        temp_max: number;
        pressure: number;
        humidity: number;
    };
    wind: {
        speed: number;
        deg: number;
    };
    name: string;
    sys: {
        country: string;
    };
}
export interface WeatherForecast {
    location: {
        lon: number;
        lat: number;
        name: string;
        country: string;
    };
    forecast: {
        forecastday: Array<{
            date: string;
            day: {
                maxtemp_c: number;
                maxtemp_f: number;
                mintemp_c: number;
                mintemp_f: number;
                condition: {
                    text: string;
                    icon: string;
                };
                chance_of_rain: number;
                humidity: number;
            };
        }>;
    };
}
export declare const formatWeatherData: (data: WeatherData, unit?: "celsius" | "fahrenheit") => string;
/**
 * 添加 天气预报 格式化函数
 * 将多天预报数据转换成易读格式
 */
export declare const formatForcecastData: (data: WeatherForecast, unit?: "celsius" | "fahrenheit") => string;
export declare const validateCityName: (city: string) => boolean;
//# sourceMappingURL=utils.d.ts.map