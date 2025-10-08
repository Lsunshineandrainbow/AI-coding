#!/usr/bin/env node
import { FastMCP } from "fastmcp";
import { z } from 'zod';
import {
    getVersion,
    formatForcecastData,
    formatWeatherData,
    validateCityName,
    WeatherData,
    WeatherForecast
} from './utils.js';


// 配置天气 API
// 实际使用时应该从环境变量读取
const WHEATHER_API_KEY = process.env.WHEATHER_API_KEY || '9901e93f3912830096b29679608b7741';
const WEATHER_API_BASE = "https://api.openweathermap.org/data/2.5";

//  * 调用 OpenWeatherMap API 的通用函数
/**
 * 
基本含义
Record<string, string>
表示一个对象类型，其中：
键（key） 必须是 string 类型
值（value） 必须是 string 类型
 */

// Endpoint 是 API 中的具体接口地址，指向特定功能的 URL 路径。
// API 基础地址 + endpoint = 完整的 API 地址
async function callWeatherAPI(endpoint: string, params: Record<string, string>): Promise<any> {
    const url = new URL(`${WEATHER_API_BASE}/${endpoint}`);
    // 添加密钥
    url.searchParams.set('appid', WHEATHER_API_KEY);
      // 添加其他参数
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
    });
    // console.log(`🌐 调用 OpenWeatherMap API: ${url.toString()}`);
    console.error(`🌐 调用 OpenWeatherMap API: ${url.toString()}`);
    
    const response = await fetch(url.toString());

    if (!response.ok) {
        throw new Error(`API 错误: ${response.status}`)
    }
    return await response.json();
}

// 创建MCP服务器
const server = new FastMCP({
    name: 'Weather MCP Demo',
    version: getVersion()
});

// 添加工具1: 获取当前天气
server.addTool({
    name: "get_current_weather",
    description: "获取指定城市的当前天气信息，包括温度、湿度、风速等详细数据",
    parameters: z.object({
        city: z.string().min(1, '城市名不能为空')
        .max(100, "城市名不能过长")
        .describe("城市名称，支持中英文，如：北京、Beijing、New York"),
        unit: z.enum(["celsius", "fahrenheit"])
            .optional()
            .default("celsius")
            .describe("温度单位，celsius(摄氏度) 或 fahrenheit(华氏度)"),
        language: z.enum(["zh", "en"])
            .optional()
            .default("zh")
            .describe("返回语言，zh(中文) 或 en(英文)")
    }),
    execute: async (args) => {
        try {
            if (!validateCityName(args.city)) {
                throw new Error("城市名称格式不正确，请输入有效的城市名称");
            }
            // console.log(`正在查询城市${args.city}, 单位 ${args.unit}, 语言: ${args.language}`);
            const weatherData: WeatherData = await callWeatherAPI('weather', {
                q: args.city,
                units: args.unit === 'celsius' ? 'metric' : 'imperial',
                lang: args.language
            });
            const formattedWeather = formatWeatherData(weatherData, args.unit);
            return formattedWeather;
        } catch(error) {
            const errorMessage = error instanceof Error ? error.message : '获取天气信息失败';
            console.error(`❌ 天气查询失败: ${errorMessage}`);
            
            // 返回用户友好的错误信息
            if (errorMessage.includes('city not found')) {
                throw new Error(`找不到城市 "${args.city}"，请检查城市名称是否正确`);
            }
            
            throw new Error(`获取天气信息失败: ${errorMessage}`);
        }
    }
});

// 添加启动代码

// console.log('启动天气mcp服务');
// console.log(`📦 版本: ${getVersion()}`);
// console.log(`🔑 API Key: ${WHEATHER_API_KEY === 'your_api_key_here' ? '❌ 未配置' : '✅ 已配置'}`);
server.start({
    transportType: "stdio",
});

// console.log("✅ 天气 MCP 服务已启动，等待连接...");