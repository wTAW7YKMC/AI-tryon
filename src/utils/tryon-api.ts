import Taro from '@tarojs/taro'

const CREATE_TASK_URL =
  'https://api-integrations.appmiaoda.com/app-7ybiv31nv6yp/api-l9nZ8EqWRq19/v1/images/kolors-virtual-try-on'
const QUERY_TASK_URL_BASE =
  'https://api-integrations.appmiaoda.com/app-7ybiv31nv6yp/api-Xa6Jx4WMprqa/v1/images/kolors-virtual-try-on'

interface CreateTaskResponse {
  code: number
  message: string
  request_id: string
  data: {
    task_id: string
    task_status: 'submitted' | 'processing' | 'succeed' | 'failed'
    created_at: number
    updated_at: number
  }
}

interface QueryTaskResponse {
  code: number
  message: string
  request_id: string
  data: {
    task_id: string
    task_status: 'submitted' | 'processing' | 'succeed' | 'failed'
    task_status_msg?: string
    created_at: number
    updated_at: number
    task_result?: {
      images: Array<{
        index: number
        url: string
      }>
    }
  }
}

export async function createTryonTask(
  humanImageUrl: string,
  clothImageUrl: string
): Promise<{success: boolean; taskId?: string; error?: string}> {
  try {
    const response = await Taro.request<CreateTaskResponse>({
      url: CREATE_TASK_URL,
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        Authorization: ''
      },
      data: {
        model_name: 'kolors-virtual-try-on-v1',
        human_image: humanImageUrl,
        cloth_image: clothImageUrl
      }
    })

    if (response.statusCode === 200 && response.data.code === 0) {
      return {
        success: true,
        taskId: response.data.data.task_id
      }
    }

    return {
      success: false,
      error: response.data.message || '创建任务失败'
    }
  } catch (error) {
    console.error('创建试衣任务失败:', error)
    return {
      success: false,
      error: '网络请求失败'
    }
  }
}

export async function queryTryonTask(
  taskId: string
): Promise<{success: boolean; status?: string; resultUrl?: string; error?: string}> {
  try {
    const response = await Taro.request<QueryTaskResponse>({
      url: `${QUERY_TASK_URL_BASE}/${taskId}`,
      method: 'GET',
      header: {
        'Content-Type': 'application/json',
        Authorization: ''
      }
    })

    if (response.statusCode === 200 && response.data.code === 0) {
      const {task_status, task_result, task_status_msg} = response.data.data

      if (task_status === 'succeed' && task_result?.images?.[0]?.url) {
        return {
          success: true,
          status: task_status,
          resultUrl: task_result.images[0].url
        }
      }

      if (task_status === 'failed') {
        return {
          success: false,
          status: task_status,
          error: task_status_msg || '任务失败'
        }
      }

      return {
        success: true,
        status: task_status
      }
    }

    return {
      success: false,
      error: response.data.message || '查询任务失败'
    }
  } catch (error) {
    console.error('查询试衣任务失败:', error)
    return {
      success: false,
      error: '网络请求失败'
    }
  }
}
